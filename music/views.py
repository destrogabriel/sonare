import json
import re
from django.views.decorators.cache import never_cache
from django.contrib.auth.decorators import login_required
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.http import require_POST
from .models import Attempt, Song


@never_cache
@login_required
def home(request):
    attempts = Attempt.objects.filter(owner=request.user).order_by('-id').values_list('data',flat=True)
    songs = Song.objects.filter(owner=request.user).order_by('-updated').values(
        'id','title','key','bpm','video','chords')
    return render(request,'index.html',{'history':list(attempts),'songs':list(songs)})


def payload(request):
    if len(request.body) <= 4096:
        try:
            obj = json.loads(request.body)
            if isinstance(obj,dict):
                return obj
        except (ValueError, RecursionError):
            pass
    return {}


def bounded(v, lo, hi):
    return type(v) is int and lo <= v <= hi


def invalid():
    return JsonResponse({'error':'Dados inválidos.'},status=400)


@login_required
@require_POST
def attempt(request):
    d = payload(request)
    if any(type(d.get(k)) is not bool for k in ('ok','b')):
        return invalid()
    row = dict(b=d['b'],ok=d['ok'],date=timezone.localdate().strftime('%d/%m/%Y'))
    if 'lesson' in d:
        if not (bounded(d['lesson'], 1, 10) and type(d.get('mic')) is bool
                and bounded(d.get('errors'), 0, 999)):
            return invalid()
        row.update(lesson=d['lesson'], mic=d['mic'], errors=d['errors'], ok=d['errors']==0)
    elif 'placement' in d:
        if not bounded(d['placement'], 0, 3):
            return invalid()
        row.update(placement=d['placement'], ok=d['placement']==3)
    elif 'listening' in d or 'service' in d:
        field = 'listening' if 'listening' in d else 'service'
        if not bounded(d[field], 0, 5 if field == 'listening' else 4):
            return invalid()
        row[field] = d[field]
    elif bounded(d.get('drill'),1,4):
        row['drill'] = d['drill']
    elif (bounded(d.get('k'),0,11) and isinstance(d.get('seq'),list)
          and 1 <= len(d['seq']) <= 16 and all(bounded(i,0,6) for i in d['seq'])):
        row.update(k=d['k'],seq=d['seq'])
    else:
        return invalid()
    Attempt.objects.create(owner=request.user,data=row)
    return JsonResponse({'ok':True})


@login_required
@require_POST
def song(request):
    d = payload(request)
    if not all(isinstance(d.get(k),str) for k in ('title','video','chords')):
        return invalid()
    chords = d['chords'].split()
    if not (0 < len(d['title'].strip()) <= 100 and bounded(d.get('key'),0,23)
            and bounded(d.get('bpm'),40,200) and re.fullmatch(r'(?:[\w-]{11})?',d['video'],re.ASCII)
            and 1 <= len(chords) <= 32 and all(re.fullmatch(r'[A-G][b#]?m?7?',c) for c in chords)):
        return invalid()
    item = Song(owner=request.user)
    if d.get('id') is not None:
        if not bounded(d['id'],1,2**53-1):
            return invalid()
        item = get_object_or_404(Song,pk=d['id'],owner=request.user)
    item.title, item.video = d['title'].strip(), d['video']
    item.chords, item.key, item.bpm = ' '.join(chords), d['key'], d['bpm']
    item.save()
    return JsonResponse({'id':item.id})
