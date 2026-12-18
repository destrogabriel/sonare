from django.contrib.auth import get_user_model
from django.test import TestCase, Client, override_settings
from .models import Attempt, Song


@override_settings(STORAGES={"default":{"BACKEND":"django.core.files.storage.FileSystemStorage"},
                             "staticfiles":{"BACKEND":"django.contrib.staticfiles.storage.StaticFilesStorage"}})
class MusicTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.a = get_user_model().objects.create_user("ana")
        cls.b = get_user_model().objects.create_user("bruno")

    def setUp(self):
        self.client.force_login(self.a)
        self.data = dict(title="Ensaio", video="", key=7, bpm=74, chords="G D Em C")

    def send(self, data, url="/musica/"):
        return self.client.post(url, data, content_type="application/json")

    def test_login(self):
        self.client.logout()
        for url in ["/","/musica/","/tentativa/"]:
            self.assertEqual(self.client.get(url).status_code,302)
        self.assertEqual(self.client.get('/entrar/').status_code,200)

    def test_song_isolation(self):
        pk=self.send(self.data).json()['id']
        self.assertContains(self.client.get('/'), "Ensaio")
        self.client.force_login(self.b)
        self.assertNotContains(self.client.get('/'), "Ensaio")
        self.assertEqual(self.send(dict(self.data,id=pk,title='Outra')).status_code,404)
        self.assertEqual(Song.objects.get().title,"Ensaio")

    def test_update(self):
        pk=self.send(self.data).json()['id']
        self.send(dict(self.data,id=pk,chords='F Am7 Bb C7'))
        self.assertEqual(Song.objects.get().chords,'F Am7 Bb C7')

    def test_bad_input(self):
        for fields in [dict(video='https://x'),dict(bpm=201),dict(key=True),dict(chords='G <script>')]:
            self.assertEqual(self.send(dict(self.data,**fields)).status_code,400)

    def test_attempts(self):
        for extra in [dict(drill=2),dict(k=5,seq=[0,4,0])]:
            self.assertEqual(self.send(dict(ok=True,b=False,**extra),'/tentativa/').status_code,200)
        self.assertEqual(Attempt.objects.count(),2)
        self.client.force_login(self.b)
        self.assertEqual(self.client.get('/').context['history'],[])

    def test_music_sessions(self):
        for key, highest in [('listening', 5), ('service', 4)]:
            for value in [0, highest, -1, highest+1, True]:
                result = self.send({'ok':True, 'b':False, key:value}, '/tentativa/')
                self.assertEqual(result.status_code, 200 if type(value) is int and value in (0, highest) else 400)
        self.assertEqual(Attempt.objects.count(), 4)

    def test_bad_attempt(self):
        self.assertEqual(self.send(dict(ok=True,b=True,k=12,seq=[8]),'/tentativa/').status_code,400)

    def test_csrf(self):
        c=Client(enforce_csrf_checks=True)
        c.force_login(self.a)
        self.assertEqual(c.post('/musica/',self.data).status_code,403)

    def test_school_progress(self):
        for fields in [dict(lesson=1,mic=True,errors=2),dict(placement=3)]:
            self.assertEqual(self.send(dict(ok=True,b=True,**fields),'/tentativa/').status_code,200)
        history=self.client.get('/').context['history']
        self.assertEqual(history[0]['placement'],3)
        self.assertFalse(history[1]['ok'])
        self.client.force_login(self.b)
        self.assertEqual(self.client.get('/').context['history'],[])

    def test_invalid_school_data(self):
        for fields in [dict(lesson=11,mic=False,errors=0),dict(placement=-1),
                       dict(lesson=True,mic='y',errors=0)]:
            self.assertEqual(self.send(dict(ok=True,b=False,**fields),'/tentativa/').status_code,400)

    def test_offline_separation(self):
        self.send(self.data)
        page=self.client.get('/offline/')
        self.assertNotContains(page,'Ensaio')
        self.assertNotContains(page,'csrfmiddlewaretoken')
        self.assertContains(page,'Treino offline')
        self.assertIn('no-store',self.client.get('/')['Cache-Control'])
        self.client.logout()
        self.assertEqual(self.client.get('/manifest.webmanifest').json()['display'],'standalone')
        self.assertEqual(self.client.get('/sw.js')['Content-Type'],'application/javascript')
        self.assertEqual(self.client.get('/offline/').status_code,200)
