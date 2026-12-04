from importlib import import_module

from django.core.management.base import BaseCommand
from django.db import transaction

from core.models import Section, Setting


class Command(BaseCommand):
    help = 'Create demo site content and replace legacy generic card descriptions.'

    @transaction.atomic
    def handle(self, *args, **kwargs):
        if not Setting.objects.exists():
            Setting.objects.create()

        data = [
            (
                'hero',
                'Make every ad dollar work harder.',
                'Performance campaigns built around qualified leads, profitable sales, and measurable growth.',
                [],
            ),
            (
                'brands',
                'Built for ambitious brands',
                'Illustrative client categories.',
                [
                    ('Retail', 'Reach shoppers with useful content, clear product stories, and campaigns built around how they browse and buy.'),
                    ('Technology', 'Explain complex products with focused positioning, thoughtful onboarding, and campaigns for the people who need them.'),
                    ('Lifestyle', 'Build a distinctive visual voice and create stories that connect your products with everyday customer needs.'),
                    ('Startups', 'Set a clear foundation for growth with practical positioning, a strong first website, and measurable launch campaigns.'),
                ],
            ),
            (
                'services',
                'Performance services, connected to outcomes.',
                'A connected approach to paid media, landing experiences, and campaign measurement.',
                [
                    ('SEO & discovery', 'Improve technical site health, target relevant search intent, and publish useful content that helps customers find you.'),
                    ('Paid media', 'Plan and optimize search and social campaigns around clear audiences, budgets, and conversion goals.'),
                    ('Social strategy', 'Choose the right channels, set a consistent publishing plan, and turn audience conversations into useful insights.'),
                    ('Content creation', 'Develop campaign copy and creative assets that explain your offer clearly across web, email, and social.'),
                    ('Brand identity', 'Define your positioning, visual direction, and brand guidelines so every customer touchpoint feels consistent.'),
                    ('Web development', 'Create responsive, accessible web experiences designed to make key information and next steps easy to find.'),
                    ('Email marketing', 'Build permission-based email journeys for onboarding, useful updates, and customer retention.'),
                    ('Analytics', 'Measure agreed goals and campaign activity with clear reporting that helps prioritize the next improvement.'),
                ],
            ),
            (
                'about',
                'Good performance starts with a good partnership.',
                'We bring strategy, creative, and technology together around the outcomes that matter to your business.',
                [
                    ('Research first', 'Understand your audience, competitors, and business goals before recommending a direction.'),
                    ('Creative thinking', 'Turn research into a distinct, practical idea that works across channels and customer touchpoints.'),
                    ('Measurable outcomes', 'Agree on useful success measures and use performance insights to improve the work over time.'),
                ],
            ),
            (
                'process',
                'A smarter path from first click to growth.',
                'A clear, collaborative process that keeps the work focused on your goals.',
                [
                    ('Discover', 'Review your goals, audience, current channels, and constraints to identify the most useful opportunity.'),
                    ('Strategize', 'Set priorities, audience messages, channel choices, and measurable outcomes for the work.'),
                    ('Create', 'Develop and review the content, design, and digital experience needed to deliver the agreed plan.'),
                    ('Optimize', 'Monitor agreed performance measures, learn from results, and refine the next round of work.'),
                ],
            ),
            (
                'portfolio',
                'Campaign thinking, built around the customer.',
                'Illustrative projects, not actual client results.',
                [
                    ('Retail launch', 'Concept: a coordinated product launch with campaign landing pages, search content, and social creative.'),
                    ('SaaS growth', 'Concept: a clearer product story and onboarding journey to help prospective users understand the value.'),
                    ('Lifestyle identity', 'Concept: a flexible visual identity and editorial direction for consistent campaigns across channels.'),
                ],
            ),
            (
                'pricing',
                'Find your starting point',
                'Illustrative service packages. The enquiry form lists monthly advertising budgets separately.',
                [
                    ('Starter — ₹15,000', 'Illustrative starting scope for a focused discovery session, a prioritized action plan, and one core deliverable.'),
                    ('Growth — ₹35,000', 'Illustrative starting scope for a broader campaign or channel plan with creative development and performance measures.'),
                    ('Scale — Custom', 'For ongoing or multi-channel work; scope, schedule, deliverables, and pricing are agreed after a discovery conversation.'),
                ],
            ),
            (
                'team',
                'Meet the disciplines',
                'Our collaborative approach.',
                [
                    ('Strategy', 'Clarifies the business goals, audience needs, positioning, and priorities that guide each project.'),
                    ('Design', 'Shapes the visual system and user experience so ideas are clear, accessible, and consistent.'),
                    ('Engineering', 'Builds and tests responsive digital experiences with maintainability and performance in mind.'),
                ],
            ),
            (
                'testimonials',
                'What collaboration looks like',
                'Demo content, not verified customer reviews.',
                [
                    ('Clear communication', 'A practical collaboration principle: align on scope, share progress, and make decisions easy to follow.'),
                    ('Thoughtful execution', 'A practical collaboration principle: connect the details of delivery to the agreed audience and goals.'),
                ],
            ),
            (
                'blog',
                'Ideas worth sharing',
                'Marketing insights.',
                [
                    ('Building a content strategy', 'Learn how to connect audience needs, useful topics, publishing priorities, and clear measures of success.'),
                    ('Understanding search intent', 'Explore how to match pages and content to what people are actually trying to find or accomplish.'),
                    ('Measuring campaign performance', 'Choose meaningful campaign goals, review the right indicators, and turn results into next steps.'),
                ],
            ),
            (
                'faq',
                'Questions before we get started?',
                'A few useful details about working with NOVEX.',
                [
                    ('How do we start?', 'Send us a short description of your goals, audience, and timeline using the enquiry form. We will review it and follow up to discuss a suitable next step.'),
                    ('Can I customize a package?', 'Yes. The listed packages are illustrative starting points. We can adjust the scope and deliverables to fit your goals and budget.'),
                    ('How do you report progress?', 'We agree on relevant goals and reporting cadence at the start, then share progress, results, and recommended next actions.'),
                ],
            ),
            (
                'contact',
                'Ready to make an impact?',
                'Tell us about your next project.',
                [],
            ),
            (
                'newsletter',
                'Stay curious.',
                'Get marketing insights in your inbox.',
                [],
            ),
        ]
        previous_copy = {
            'hero': (
                'Make your brand impossible to ignore.',
                'Strategy meets creativity. Build meaningful digital experiences that turn attention into growth.',
            ),
            'services': (
                'Growth is not an accident.',
                'A connected approach to digital marketing.',
            ),
            'process': ('From insight to impact', 'Our approach.'),
            'portfolio': ('Selected concepts', 'Illustrative projects, not actual client results.'),
            'about': (
                'Ideas with impact.',
                'We combine research, design and technology to solve business problems.',
            ),
            'faq': ('Good questions.', 'Everything you need to get started.'),
        }

        for order, (kind, title, subtitle, cards) in enumerate(data):
            items = [{'title': card_title, 'text': description} for card_title, description in cards]
            section = Section.objects.filter(kind=kind).first()
            if section is None:
                Section.objects.create(
                    kind=kind, title=title, subtitle=subtitle, order=75 if kind == 'pricing' else order, items=items,
                    visible=kind != 'testimonials',
                )
                continue

            if (section.title, section.subtitle) == previous_copy.get(kind):
                section.title = title
                section.subtitle = subtitle
                section.save(update_fields=['title', 'subtitle'])

            descriptions = {card['title']: card['text'] for card in items}
            updated_items = [
                {
                    **card,
                    'text': descriptions.get(card.get('title'), card.get('text', '')),
                }
                if card.get('text') == 'Contact us to learn more.'
                else card
                for card in section.items
            ]
            if updated_items != section.items:
                section.items = updated_items
                section.save(update_fields=['items'])

        if not Section.objects.filter(kind='navigation').exists():
            defaults = import_module('core.migrations.0002_landing_content')
            defaults.configure_landing(Section.objects.all())

        self.stdout.write(self.style.SUCCESS('Demo content is ready.'))
