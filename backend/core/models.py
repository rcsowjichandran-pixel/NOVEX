from django.db import models
class Section(models.Model):
    kind=models.CharField(max_length=40)
    title=models.CharField(max_length=200)
    subtitle=models.TextField(blank=True)
    items=models.JSONField(default=list,blank=True)
    content=models.JSONField(default=dict,blank=True)
    order=models.PositiveIntegerField(default=0)
    visible=models.BooleanField(default=True)
    animation=models.CharField(max_length=20,default='fade',choices=[(x,x) for x in ['fade','slide','scale','none']])
    duration=models.FloatField(default=.6)
    class Meta: ordering=['order','id']
    def __str__(self): return self.title
class Setting(models.Model):
    brand=models.CharField(max_length=100,default='NOVEX Digital')
    accent=models.CharField(max_length=7,default='#a78bfa')
    email=models.EmailField(default='hello@example.com')
    footer=models.CharField(max_length=200,default='Strategy. Creativity. Growth.')
class Lead(models.Model):
    name=models.CharField(max_length=120)
    email=models.EmailField()
    message=models.TextField()
    kind=models.CharField(max_length=30,default='contact')
    status=models.CharField(max_length=20,default='new',choices=[(x,x) for x in ['new','in progress','completed']])
    notes=models.TextField(blank=True)
    created=models.DateTimeField(auto_now_add=True)
class Event(models.Model):
    action=models.CharField(max_length=40)
    target=models.CharField(max_length=150)
    created=models.DateTimeField(auto_now_add=True)
