from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Event, Lead, Section


class AnalyticsApiTests(APITestCase):
    def setUp(self):
        staff_user = get_user_model().objects.create_user(
            username='analytics-staff',
            password='test-password',
            is_staff=True,
        )
        self.client.force_authenticate(user=staff_user)

    def test_public_page_event_appears_in_staff_analytics(self):
        visitor = self.client_class()
        event = visitor.post('/api/event/', {'action': 'page', 'target': 'home'}, format='json')

        self.assertEqual(event.status_code, 201)
        dashboard = self.client.get('/api/manage/analytics/')
        self.assertEqual(dashboard.status_code, 200)
        self.assertEqual(dashboard.data['page_views'], 1)
        self.assertEqual(dashboard.data['targets'], [{'target': 'home', 'total': 1}])

    def test_returns_daily_action_and_target_summaries(self):
        Event.objects.create(action='page', target='home')
        Event.objects.create(action='click', target='home')
        Event.objects.create(action='faq', target='0')
        old_event = Event.objects.create(action='click', target='old page')
        Event.objects.filter(pk=old_event.pk).update(
            created=timezone.now() - timedelta(days=120),
        )

        response = self.client.get('/api/manage/analytics/?days=7')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['total_events'], 3)
        self.assertEqual(response.data['page_views'], 1)
        self.assertEqual(response.data['interactions'], 2)
        self.assertEqual(response.data['tracked_targets'], 2)
        self.assertEqual(len(response.data['daily']), 7)
        self.assertEqual(sum(row['total'] for row in response.data['daily']), 3)
        action_counts = {
            row['action']: row['total']
            for row in response.data['actions']
        }
        self.assertEqual(action_counts['page'], 1)
        self.assertEqual(response.data['targets'][0], {'target': 'home', 'total': 2})

    def test_rejects_unsupported_date_ranges(self):
        response = self.client.get('/api/manage/analytics/?days=365')

        self.assertEqual(response.status_code, 400)
        self.assertIn('days', response.data)

    def test_requires_staff_access(self):
        regular_user = get_user_model().objects.create_user(
            username='regular-user',
            password='test-password',
        )
        self.client.force_authenticate(user=regular_user)

        response = self.client.get('/api/manage/analytics/')

        self.assertEqual(response.status_code, 403)


class SeedCommandTests(TestCase):
    def test_seed_updates_unedited_landing_headings(self):
        Section.objects.create(
            kind='hero',
            title='Make your brand impossible to ignore.',
            subtitle='Strategy meets creativity. Build meaningful digital experiences that turn attention into growth.',
        )

        call_command('seed')

        hero = Section.objects.get(kind='hero')
        self.assertEqual(hero.title, 'Make every ad dollar work harder.')
        self.assertEqual(
            hero.subtitle,
            'Performance campaigns built around qualified leads, profitable sales, and measurable growth.',
        )

    def test_seed_replaces_legacy_placeholders_without_overwriting_custom_copy(self):
        Section.objects.create(
            kind='services',
            title='Services',
            items=[
                {'title': 'SEO & discovery', 'text': 'Contact us to learn more.'},
                {'title': 'Custom service', 'text': 'Keep this editor-written description.'},
            ],
        )

        call_command('seed')

        services = Section.objects.get(kind='services')
        self.assertEqual(
            services.items[0]['text'],
            'Improve technical site health, target relevant search intent, and publish useful content that helps customers find you.',
        )
        self.assertEqual(
            services.items[1]['text'],
            'Keep this editor-written description.',
        )

    def test_seed_populates_every_demo_card_with_specific_copy(self):
        call_command('seed')

        cards = [
            card
            for section in Section.objects.filter(kind__in=['brands', 'services', 'about', 'process', 'portfolio', 'faq'])
            for card in section.items
        ]
        self.assertTrue(cards)
        self.assertTrue(all(card.get('text') for card in cards))
        self.assertFalse(any(card['text'] == 'Contact us to learn more.' for card in cards))
        self.assertGreater(len({card['text'] for card in cards}), 1)


class LandingEditorTests(APITestCase):
    def test_staff_can_manage_lead_status_and_follow_up_notes(self):
        staff = get_user_model().objects.create_user(username='lead-editor', is_staff=True)
        self.client.force_authenticate(staff)
        response = self.client.post('/api/manage/leads/', {
            'name': 'Example Lead',
            'email': 'lead@example.com',
            'message': 'Interested in a campaign audit.',
            'kind': 'contact',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        url = f"/api/manage/leads/{response.data['id']}/"
        response = self.client.patch(url, {
            'status': 'in progress',
            'notes': 'Review the campaign brief.',
        }, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['status'], 'in progress')
        self.assertEqual(response.data['notes'], 'Review the campaign brief.')
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_staff_can_publish_edit_reorder_and_delete_landing_content(self):
        staff = get_user_model().objects.create_user(username='landing-editor', is_staff=True)
        self.client.force_authenticate(staff)
        section = {
            'kind': 'trusted', 'title': 'Trusted by', 'visible': False, 'order': 20,
            'content': {'button': 'Explore our work', 'href': '#portfolio'},
            'items': [{'title': 'Example test record', 'imageUrl': 'https://example.com/logo.png'}],
        }
        response = self.client.post('/api/manage/sections/', section, format='json')
        self.assertEqual(response.status_code, 201)
        section_id = response.data['id']
        url = f'/api/manage/sections/{section_id}/'
        self.assertEqual(self.client.get('/api/site/').data['sections'], [])

        response = self.client.patch(url, {'visible': True, 'order': 8}, format='json')
        self.assertEqual(response.status_code, 200)
        published = self.client.get('/api/site/').data['sections']
        self.assertEqual(published[0]['order'], 8)
        self.assertEqual(published[0]['content']['button'], 'Explore our work')
        self.assertEqual(published[0]['items'][0]['imageUrl'], section['items'][0]['imageUrl'])

        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get('/api/site/').data['sections'], [])


class GrowthPlanSubmissionTests(APITestCase):
    def test_growth_plan_enquiry_accepts_campaign_qualification_details(self):
        response = self.client.post(
            '/api/lead/',
            {
                'name': 'Alex Example',
                'email': 'alex@example.com',
                'kind': 'performance-marketing',
                'message': (
                    'Company: Example Co\n'
                    'Website: https://example.com\n'
                    'Monthly ad budget: ₹50,000–₹2,00,000\n'
                    'Primary growth goal: Generate more qualified leads'
                ),
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        lead = Lead.objects.get(email='alex@example.com')
        self.assertEqual(lead.kind, 'performance-marketing')
        self.assertIn('Monthly ad budget: ₹50,000–₹2,00,000', lead.message)
