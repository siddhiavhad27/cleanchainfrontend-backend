import json
import requests
from streamlit_lottie import st_lottie
import streamlit as st


def load_lottie_url(url):
    try:
        r = requests.get(url)
        if r.status_code == 200:
            return r.json()
    except:
        pass
    return None


def load_lottie_file(filepath):
    try:
        with open(filepath, "r") as f:
            return json.load(f)
    except Exception:
        return None


def show_lottie(animation, height=260):
    if animation:
        st_lottie(animation, height=height)
    else:
        pass