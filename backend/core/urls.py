from datetime import timedelta

from django.db.models import Count
from django.db.models.functions import TruncDate
from django.urls import path,include
from django.contrib import admin
from rest_framework import serializers,viewsets,routers,permissions,throttling
from rest_framework.decorators import api_view,permission_classes,throttle_classes
from rest_framework.response import Response
from rest_framework.authtoken.views import ObtainAuthToken
from django.utils import timezone
from .models import Section,Setting,Lead,Event
class Staff(permissions.BasePermission):
    def has_permission(self,request,view): return bool(request.user.is_authenticated and request.user.is_staff)
class LoginThrottle(throttling.AnonRateThrottle): scope='login'
class Login(ObtainAuthToken): throttle_classes=[LoginThrottle]
class SectionSerializer(serializers.ModelSerializer):
    class Meta: model=Section; fields='__all__'
    def validate_items(self,v):
        if not isinstance(v,list) or any(not isinstance(i,dict) or not isinstance(i.get('title'),str) or not isinstance(i.get('text',''),str) for i in v): raise serializers.ValidationError('Use a list of title/text objects.')
        text_fields = (
            'key', 'type', 'placeholder', 'href', 'button', 'image', 'imageUrl', 'alt',
            'detail', 'label', 'support', 'metrics',
        )
        for item in v:
            if any(key in item and not isinstance(item[key], str) for key in text_fields):
                raise serializers.ValidationError('Item labels, image references and link destinations must be text.')
            if 'required' in item and not isinstance(item['required'], bool):
                raise serializers.ValidationError('Required must be true or false.')
        return v
    def validate(self, values):
        kind = values.get('kind', getattr(self.instance, 'kind', None))
        items = values.get('items', getattr(self.instance, 'items', []))
        if kind == 'enquiry':
            keys = [item.get('key') for item in items if item.get('key') in ('name', 'email')]
            if len(keys) != len(set(keys)):
                raise serializers.ValidationError({'items': 'Use each lead field at most once.'})
        return values
    def validate_content(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError('Use an object for section content.')
        if any(not isinstance(key, str) or not isinstance(text, str) for key, text in value.items()):
            raise serializers.ValidationError('Section content values must be text.')
        return value
    def validate_duration(self,v):
        if not 0<=v<=2: raise serializers.ValidationError('Use 0 to 2 seconds.')
        return v
class SettingSerializer(serializers.ModelSerializer):
    class Meta: model=Setting; fields='__all__'
class LeadSerializer(serializers.ModelSerializer):
    class Meta: model=Lead; fields='__all__'
class PublicLead(serializers.ModelSerializer):
    class Meta: model=Lead; fields=['name','email','message','kind']
class EventSerializer(serializers.ModelSerializer):
    class Meta: model=Event; fields='__all__'; read_only_fields=['created']
    def validate_action(self,v):
        if v not in ['page','click','faq','filter','scroll','theme']: raise serializers.ValidationError('Unknown action')
        return v
class Base(viewsets.ModelViewSet): permission_classes=[Staff]
class Sections(Base): queryset=Section.objects.all(); serializer_class=SectionSerializer
class Settings(Base): queryset=Setting.objects.all(); serializer_class=SettingSerializer
class Leads(Base): queryset=Lead.objects.order_by('-created'); serializer_class=LeadSerializer
class Events(viewsets.ReadOnlyModelViewSet): permission_classes=[Staff]; queryset=Event.objects.order_by('-created'); serializer_class=EventSerializer
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def site(request):
    settings = Setting.objects.first() or Setting()
    return Response({'settings': SettingSerializer(settings).data, 'sections': SectionSerializer(Section.objects.filter(visible=True), many=True).data})
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
@throttle_classes([throttling.AnonRateThrottle])
def lead(request):
    s=PublicLead(data=request.data); s.is_valid(raise_exception=True); s.save(); return Response({'ok':True},status=201)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
@throttle_classes([throttling.AnonRateThrottle])
def event(request):
    s=EventSerializer(data=request.data); s.is_valid(raise_exception=True); s.save(); return Response({'ok':True},status=201)
@api_view(['GET'])
@permission_classes([Staff])
def analytics(request):
    try:
        days = int(request.query_params.get('days', '30'))
    except (TypeError, ValueError):
        return Response({'days': 'Choose 7, 30, or 90 days.'}, status=400)
    if days not in (7, 30, 90):
        return Response({'days': 'Choose 7, 30, or 90 days.'}, status=400)

    end_date = timezone.localdate()
    start_date = end_date - timedelta(days=days - 1)
    events = Event.objects.filter(created__date__gte=start_date, created__date__lte=end_date)
    total_events = events.count()
    action_counts = list(
        events.values('action').annotate(total=Count('id')).order_by('-total', 'action')
    )
    target_counts = list(
        events.values('target').annotate(total=Count('id')).order_by('-total', 'target')[:8]
    )
    daily_counts = {
        row['date']: row['total']
        for row in events.annotate(date=TruncDate('created'))
        .values('date')
        .annotate(total=Count('id'))
    }
    page_views = next(
        (row['total'] for row in action_counts if row['action'] == 'page'),
        0,
    )

    return Response({
        'days': days,
        'start_date': start_date.isoformat(),
        'end_date': end_date.isoformat(),
        'total_events': total_events,
        'page_views': page_views,
        'interactions': total_events - page_views,
        'tracked_targets': events.values('target').distinct().count(),
        'daily': [
            {
                'date': (start_date + timedelta(days=offset)).isoformat(),
                'total': daily_counts.get(start_date + timedelta(days=offset), 0),
            }
            for offset in range(days)
        ],
        'actions': action_counts,
        'targets': target_counts,
    })
router=routers.DefaultRouter()
for name,view in [('sections',Sections),('settings',Settings),('leads',Leads),('events',Events)]: router.register(name,view)
for model in [Section,Setting,Lead,Event]: admin.site.register(model)
urlpatterns=[
    path('admin/',admin.site.urls),
    path('api/login/',Login.as_view()),
    path('api/site/',site),
    path('api/lead/',lead),
    path('api/event/',event),
    path('api/manage/analytics/',analytics),
    path('api/manage/',include(router.urls)),
]
