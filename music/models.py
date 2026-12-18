from django.conf import settings
from django.db import models


class Attempt(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created = models.DateTimeField(auto_now_add=True)
    data = models.JSONField()


class Song(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    video = models.CharField(max_length=11, blank=True)
    key = models.PositiveSmallIntegerField()
    bpm = models.PositiveSmallIntegerField()
    chords = models.CharField(max_length=256)
    updated = models.DateTimeField(auto_now=True)
