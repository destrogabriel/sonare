from django.apps import AppConfig
from django.db.backends.signals import connection_created


def private_schema(sender, connection, **kwargs):
    if connection.vendor == 'postgresql':
        with connection.cursor() as cursor:
            cursor.execute('SET search_path TO sonare')


class MusicConfig(AppConfig):
    name = "music"

    def ready(self):
        connection_created.connect(private_schema)
