"""Private, best-effort mail after a successful registration."""
import json
import logging
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from .config import settings

logger = logging.getLogger(__name__)
SIGNUP_ALERT_SUBJECT = "ExoDéclic : nouvelle inscription"
SIGNUP_ALERT_BODY = "Un nouveau compte vient d’être créé sur ExoDéclic."


def signup_alert_enabled() -> bool:
    return bool(settings.resend_api_key and settings.resend_api_key.get_secret_value()
                and settings.signup_alert_from and settings.signup_alert_to)


def send_signup_alert() -> None:
    if not signup_alert_enabled():
        return
    request = Request(
        "https://api.resend.com/emails",
        data=json.dumps({
            "from": settings.signup_alert_from,
            "to": [settings.signup_alert_to],
            "subject": SIGNUP_ALERT_SUBJECT,
            "text": SIGNUP_ALERT_BODY,
        }, ensure_ascii=False).encode("utf-8"),
        headers={
            "Authorization": "Bearer " + settings.resend_api_key.get_secret_value(),
            "Content-Type": "application/json",
            "User-Agent": "ExoDeclic-SignupAlerts/1.0",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=5):
            pass
    except HTTPError as exc:
        # Never log the body, which may contain the configured recipient.
        logger.warning("Signup alert not accepted (HTTP %s)", exc.code)
    except (URLError, OSError):
        logger.warning("Signup alert not sent (network failure)")
