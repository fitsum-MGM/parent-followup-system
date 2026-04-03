import os
import requests
from django.conf import settings

def send_ethio_telecom_sms(phone_number, message):
    """
    Mock implementation of Ethio Telecom SMS Gateway API.
    In production, this would make an actual HTTP request to the telecom provider.
    """
    if not phone_number:
        return False
        
    print(f"[SMS SERVICE] Sending SMS to {phone_number}...")
    print(f"[SMS SERVICE] Message: {message}")
    
    # Placeholder for actual API call
    # response = requests.post(
    #     "https://api.ethiotelecom.et/sms/send",
    #     json={"to": phone_number, "text": message},
    #     headers={"Authorization": f"Bearer {settings.SMS_API_KEY}"}
    # )
    # return response.status_code == 200
    
    print("[SMS SERVICE] SMS sent successfully (Simulated).")
    return True
