# Testes locais independentes das credenciais de produção.
import os
os.environ["DJANGO_DEBUG"] = "True"
os.environ["DATABASE_URL"] = ""
from .settings import *  # noqa
