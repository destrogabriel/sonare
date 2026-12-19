from django.http import JsonResponse
from django.shortcuts import render
from django.templatetags.static import static
from django.views.decorators.cache import never_cache

ASSETS = ('room.js', 'follow.js', 'vocal.js', 'live.css', 'listening.js', 'worship.js', 'service.js', 'app.js', 'school.js', 'ear.js', 'studio.js', 'samples.js', 'band.js',
          'practice.js', 'band.css', 'practice.css', 'school.css', 'bass.mp3',
          'kit.mp3', 'piano.mp3', 'icon192.png', 'icon512.png', 'icon180.png')


def manifest(request):
    return JsonResponse({
        'id': '/', 'start_url': '/', 'scope': '/', 'display': 'standalone',
        'name': 'Sonare • Estudo musical', 'short_name': 'Sonare', 'lang': 'pt-BR',
        'theme_color': '#0d0e19', 'background_color': '#0d0e19',
        'icons': [{'src': static(f'icon{n}.png'), 'sizes': f'{n}x{n}', 'type': 'image/png'}
                  for n in (192, 512)]
    }, content_type='application/manifest+json')


@never_cache
def worker(request):
    return render(request, 'worker.js', {'assets': [static(x) for x in ASSETS]},
                  content_type='application/javascript')


def offline(request):
    return render(request, 'index.html', {'offline': True, 'history': [], 'songs': []})
