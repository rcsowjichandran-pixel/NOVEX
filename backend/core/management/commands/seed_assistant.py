from django.core.management.base import BaseCommand

from core.models import Section


class Command(BaseCommand):
    help = 'Set up the editable NOVEX landing-page assistant.'

    def handle(self, *args, **options):
        _, created = Section.objects.get_or_create(
            kind='assistant',
            defaults={
                'title': 'NOVEX Assistant',
                'subtitle': 'Hi! I can help you explore digital marketing services, see sample campaign reports, or get in touch with NOVEX.',
                'order': 140,
                'content': {
                    'launch': 'Ask NOVEX',
                    'close': 'Close assistant',
                    'note': 'Answers based on published NOVEX information',
                    'input': 'Ask about services, pricing, or reporting',
                    'send': 'Send question',
                    'outOfScope': 'I can answer questions about NOVEX Digital and digital marketing. Try asking about SEO, paid ads, budgets, or campaign reporting.',
                    'missingAnswer': 'I couldn’t find that answer in NOVEX’s published information. Try naming the service or marketing topic you’re asking about.',
                    'enquiries': 'Share your priorities and timeline through the NOVEX growth-plan form.',
                    'careers': 'I don’t have a verified list of openings. Send NOVEX a short enquiry about the type of role you’re interested in.',
                    'partnerships': 'For partnership or supplier enquiries, share a short introduction and the type of collaboration you’re proposing.',
                    'enquiryButton': 'Open the enquiry form',
                },
                'items': [
                    {'title': 'Explore services', 'label': 'Shortcut'},
                    {'title': 'Show budget options', 'label': 'Shortcut'},
                    {'title': 'See campaign examples', 'label': 'Shortcut'},
                    {'title': 'Jobs and careers', 'label': 'Shortcut'},
                    {'title': 'Partnership enquiries', 'label': 'Shortcut'},
                ],
            },
        )
        message = 'Website assistant created.' if created else 'Website assistant already exists.'
        self.stdout.write(self.style.SUCCESS(message))
