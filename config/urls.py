from django.contrib import admin
from django.contrib.auth import views as auth
from django.urls import path
from music import views, pwa

urlpatterns = [
    path("offline/", pwa.offline),
    path("manifest.webmanifest", pwa.manifest),
    path("sw.js", pwa.worker),
    path("admin/", admin.site.urls),
    path("entrar/", auth.LoginView.as_view(template_name="login.html")),
    path("sair/", auth.LogoutView.as_view()),
    path("", views.home),
    path("tentativa/", views.attempt),
    path("musica/", views.song),
]
