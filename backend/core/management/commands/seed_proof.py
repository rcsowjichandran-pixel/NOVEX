from django.core.management.base import BaseCommand
from django.db import transaction

from core.models import Section


SAMPLE_REPORTS = [
    {
        'title': 'Retail launch',
        'label': 'Illustrative report',
        'text': 'A specialty retailer is preparing a product launch and wants more of its paid traffic to turn into orders.',
        'support': 'Build a launch landing page, separate branded and non-branded search, and track checkout completion by campaign.',
        'metrics': 'Purchase conversion rate: 1.8% → 2.4%\nCost per order: ₹820 → ₹650',
        'detail': 'Example comparison: 30 days before and after launch.',
    },
    {
        'title': 'SaaS lead generation',
        'label': 'Illustrative report',
        'text': 'A B2B software team gets demo requests but needs a clearer view of which campaigns attract qualified buyers.',
        'support': 'Rewrite the demo page around buyer use cases, tighten search targeting, and connect lead qualification to campaign reporting.',
        'metrics': 'Qualified demos: 18 → 27\nCost per qualified demo: ₹4,200 → ₹3,350',
        'detail': 'Example comparison: Two consecutive 30-day periods.',
    },
    {
        'title': 'Lifestyle brand growth',
        'label': 'Illustrative report',
        'text': 'A lifestyle brand needs to find which creative ideas generate purchases and which work mainly for discovery.',
        'support': 'Test three creative directions, give each a matching landing page, and report prospecting and remarketing separately.',
        'metrics': 'Return on ad spend: 2.1× → 2.8×\nCost per first order: ₹940 → ₹760',
        'detail': 'Example comparison: The first and final 30 days of a campaign test.',
    },
]

PROOF_SECTIONS = [
    {
        'kind': 'trusted',
        'title': 'Trusted by',
        'subtitle': 'Client relationships and approved brand logos.',
        'order': 20,
        'visible': False,
        'content': {'eyebrow': 'CLIENTS'},
        'items': [
            {'title': 'Client name', 'text': 'Replace with an approved description of the work NOVEX supported.', 'label': 'Draft template'},
        ],
    },
    {
        'kind': 'case-studies',
        'title': 'How we measure campaign improvement',
        'subtitle': 'Three fictional scenarios show the support we would provide and how we would compare results. All figures are illustrative.',
        'order': 45,
        'visible': True,
        'content': {'eyebrow': 'SAMPLE CAMPAIGN REPORTS', 'button': 'Plan a campaign with NOVEX', 'href': '#lead-form'},
        'items': SAMPLE_REPORTS,
    },
    {
        'kind': 'awards',
        'title': 'Awards and recognition',
        'subtitle': 'Industry recognition for NOVEX Digital.',
        'order': 55,
        'visible': False,
        'content': {'eyebrow': 'RECOGNITION'},
        'items': [
            {'title': 'Award name', 'text': 'Add the organizer, award category, and the work recognized.', 'detail': 'Year', 'label': 'Draft template'},
        ],
    },
]


class Command(BaseCommand):
    help = 'Add illustrative campaign reports and unpublished client and award templates.'

    @transaction.atomic
    def handle(self, *args, **options):
        updated = 0
        for entry in PROOF_SECTIONS:
            section = Section.objects.select_for_update().filter(kind=entry['kind']).first()
            if section is None:
                Section.objects.create(**entry)
            elif not section.items and not section.visible:
                for key in ('title', 'subtitle', 'visible', 'items'):
                    setattr(section, key, entry[key])
                section.content = {**section.content, **entry['content']}
                section.save(update_fields=['title', 'subtitle', 'visible', 'items', 'content'])
            else:
                continue
            updated += 1

        self.stdout.write(self.style.SUCCESS(f'Prepared {updated} proof sections.'))
