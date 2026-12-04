from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient


class NormalUserProfileViewTests(TestCase):
    def test_requires_authentication(self):
        response = APIClient().get(reverse("normal-user-profile"))

        self.assertEqual(response.status_code, 401)
