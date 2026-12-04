from django.db import migrations, models


def populate_landing(apps, schema_editor):
    sections = apps.get_model('core', 'Section').objects.using(schema_editor.connection.alias)
    if sections.exists():
        configure_landing(sections)


def configure_landing(sections):
    def configure(kind, order, title='', subtitle='', items=None, visible=True, **content):
        section = sections.filter(kind=kind).first()
        if section is None:
            sections.create(
                kind=kind, title=title, subtitle=subtitle, items=items or [],
                visible=visible, order=order, content=content,
            )
        else:
            section.order = order
            section.content = {**content, **section.content}
            section.save(update_fields=['order', 'content'])

    configure('navigation', 0, 'Navigation', items=[
        {'title': 'Services', 'href': '#services'},
        {'title': 'Campaign work', 'href': '#portfolio'},
        {'title': 'Why NOVEX', 'href': '#why-novex'},
        {'title': 'FAQs', 'href': '#faqs'},
    ], button='Talk to our team', href='#lead-form', menu='Menu', skip='Skip to content')

    configure('hero', 10, 'Make every ad dollar work harder.',
              'Performance campaigns built around qualified leads, profitable sales, and measurable growth.',
              items=[{'title': title} for title in ('Clear priorities', 'Measurable goals', 'Transparent reporting')],
              eyebrow='PERFORMANCE MARKETING', button='Get a growth plan', href='#lead-form',
              secondary='Explore our services', secondaryHref='#services')
    sections.filter(kind='hero', items=[]).update(items=[
        {'title': 'Clear priorities'}, {'title': 'Measurable goals'}, {'title': 'Transparent reporting'},
    ])
    configure('enquiry', 15, 'Get a growth plan', 'Tell us where you want your campaigns to go.', items=[
        {'key': 'name', 'title': 'Your name', 'type': 'text', 'required': True},
        {'key': 'email', 'title': 'Work email', 'type': 'email', 'required': True},
        {'title': 'Company', 'type': 'text'},
        {'title': 'Website', 'type': 'url', 'placeholder': 'https://'},
        {'title': 'Monthly ad budget', 'type': 'select', 'required': True, 'placeholder': 'Select a range',
         'text': 'Under ₹50,000\n₹50,000–₹2,00,000\n₹2,00,000–₹10,00,000\nAbove ₹10,00,000\nStill deciding'},
        {'title': 'Main goal', 'type': 'select', 'required': True, 'placeholder': 'What would you like to improve?',
         'text': 'Generate more qualified leads\nGrow online sales\nReduce acquisition costs\nImprove campaign tracking\nLaunch a new campaign'},
    ], button='Request my growth plan', consent='I agree to be contacted about this request.',
        note='No obligation. Your details are used only to respond to your enquiry.',
        success='Thanks. Your growth-plan request is on its way.', error='We could not submit your request. Please try again.')
    configure('trusted', 20, 'Trusted by', visible=False, eyebrow='CLIENTS')
    configure('brands', 25, 'Built for ambitious brands', 'Campaign strategy for different markets and buyer journeys.',
              items=[{'title': 'Retail'}, {'title': 'Technology'}, {'title': 'Lifestyle'}, {'title': 'Startups'}],
              eyebrow='WHO WE HELP')
    sections.filter(kind='brands', subtitle='Illustrative client categories.').update(
        subtitle='Campaign strategy for different markets and buyer journeys.',
    )
    configure('services', 30, 'Performance services, connected to outcomes.', eyebrow='WHAT WE DO')
    configure('portfolio', 40, 'Campaign concepts', eyebrow='OUR THINKING', label='ILLUSTRATIVE CONCEPT',
              note='Illustrative campaign concept')
    configure('case-studies', 45, 'Case studies', visible=False, eyebrow='CLIENT RESULTS')
    configure('credentials', 50, 'Partnerships and credentials', visible=False, eyebrow='CREDENTIALS')
    configure('awards', 55, 'Awards and recognition', visible=False, eyebrow='RECOGNITION')
    configure('measurement', 60, 'Know what your spend is actually doing.',
              'We connect campaign activity to lead quality, conversion costs, and revenue signals.',
              items=[
                  {'title': 'Spend', 'text': 'Budget', 'detail': 'Controlled'},
                  {'title': 'Leads', 'text': 'Quality', 'detail': 'Qualified'},
                  {'title': 'Revenue', 'text': 'Impact', 'detail': 'Measured'},
              ], eyebrow='THE RIGHT SIGNALS', button='Build a clearer measurement plan', href='#lead-form',
              chartTitle='Campaign health', chartNote='Illustrative view', chartCaption='From click to outcome',
              chartStart='Campaign launch', chartMiddle='Optimization', chartEnd='Business outcome',
              chartValues='34,49,42,63,54,72,66,88,76,96,82,100')
    configure('process', 70, 'Our approach', eyebrow='HOW WE WORK')
    configure('about', 80, 'Why NOVEX', eyebrow='WHY NOVEX', button='Meet your growth team', href='#lead-form')
    configure('testimonials', 90, 'Testimonials', visible=False, eyebrow='CLIENT PERSPECTIVES')
    sections.filter(kind='testimonials', title='What collaboration looks like',
                    subtitle='Demo content, not verified customer reviews.').update(
        title='Testimonials', subtitle='', visible=False, items=[],
    )
    configure('faq', 100, 'Frequently asked questions', eyebrow='GOOD TO KNOW',
              button='Still have a question? Email us', href='@email')
    configure('contact', 110, 'Let’s make your next campaign count.', 'Share your goals and we’ll help you find the next step.',
              eyebrow='READY WHEN YOU ARE', button='Start a conversation', href='#lead-form')
    sections.filter(kind='contact', title='Ready to make an impact?', subtitle='Tell us about your next project.').update(
        title='Let’s make your next campaign count.', subtitle='Share your goals and we’ll help you find the next step.',
    )
    configure('footer', 120, 'Footer', copyright='All rights reserved.', privacy='Privacy preferences')
    configure('privacy', 130, 'Analytics preferences',
              'Optional analytics record page and button interactions, not form contents.',
              allow='Allow analytics', decline='Decline')


class Migration(migrations.Migration):
    dependencies = [('core', '0001_initial')]
    operations = [
        migrations.AddField(
            model_name='section', name='content', field=models.JSONField(blank=True, default=dict),
        ),
        migrations.RunPython(populate_landing, migrations.RunPython.noop),
    ]
