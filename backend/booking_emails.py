import logging
import os
from html import escape

from emailer import EMAIL_FROM_NAME, send_email

logger = logging.getLogger(__name__)

STATUS_COPY = {
    "pending": ("We have received your hall booking request", "Our host team will review it and confirm within one business day."),
    "confirmed": ("Your hall booking is confirmed", "We look forward to welcoming you and your guests."),
    "rejected": ("Your hall booking could not be accepted", "Please choose another date or hall, or reply to our team for help."),
    "cancelled": ("Your hall booking has been cancelled", "The date has been released. We hope to host you another time."),
}


def _rows(b: dict) -> str:
    items = [("Reference", b["ref"]), ("Hall", b["hall_name"]), ("Date", b["date"]), ("Arrival", b["time"]),
             ("Occasion", b["event"]), ("Guests", str(b["guests"])), ("Setup", b["setup"]), ("Catering", b["catering"]),
             ("Contact", b["name"]), ("Phone", b.get("phone") or "-")]
    return "".join(f'<tr><td style="padding:6px 0;color:#8a7d70;font-size:12px;width:120px">{escape(k)}</td>'
                   f'<td style="padding:6px 0;color:#1a1818;font-size:14px">{escape(v)}</td></tr>' for k, v in items)


def _wrap(heading: str, intro: str, b: dict) -> str:
    return (f'<table role="presentation" width="100%" style="background:#f7f2e9"><tr><td style="padding:32px;font-family:Georgia,serif">'
            f'<p style="font-size:11px;letter-spacing:2px;color:#c86d4e;text-transform:uppercase;font-family:Arial,sans-serif">{escape(EMAIL_FROM_NAME)}</p>'
            f'<h1 style="font-size:28px;font-weight:normal;color:#1a1818;margin:8px 0 12px">{escape(heading)}</h1>'
            f'<p style="font-family:Arial,sans-serif;font-size:14px;color:#4a4440;line-height:1.6">{escape(intro)}</p>'
            f'<table role="presentation" style="font-family:Arial,sans-serif;margin-top:16px">{_rows(b)}</table>'
            f'<p style="font-family:Arial,sans-serif;font-size:11px;color:#8a7d70;margin-top:28px">Sent by {escape(EMAIL_FROM_NAME)}. '
            f'We never ask for your password or card details by email.</p></td></tr></table>')


async def notify_customer(b: dict) -> None:
    heading, intro = STATUS_COPY[b["status"]]
    try:
        await send_email(to=[b["user_email"]], subject=f"{heading} - {b['ref']}", html=_wrap(heading, intro, b),
                         idempotency_key=f"booking-{b['id']}-{b['status']}")
    except Exception as exc:
        logger.warning("Customer email failed for %s: %s", b["ref"], exc)


async def notify_admins(b: dict) -> None:
    admins = [e.strip() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if "@" in e]
    if not admins:
        return
    try:
        await send_email(to=admins, subject=f"New hall booking request {b['ref']} - {b['hall_name']} on {b['date']}",
                         html=_wrap("New hall booking request", f"Requested by {b['user_email']}. Review it in the admin page.", b),
                         idempotency_key=f"booking-{b['id']}-admin")
    except Exception as exc:
        logger.warning("Admin email failed for %s: %s", b["ref"], exc)
