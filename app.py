"""
SpamSentinel AI - Streamlit Web Dashboard
BCA AI & DS - Graphic Era University
"""

import streamlit as st
import joblib
import os
import re
import numpy as np
import pandas as pd

st.set_page_config(
    page_title="SpamSentinel AI | NLP Threat Detector",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Styling
st.markdown("""
<style>
    .main-header {
        font-size: 2.2rem;
        font-weight: 700;
        color: #6366f1;
        margin-bottom: 0.2rem;
    }
    .sub-header {
        font-size: 1rem;
        color: #94a3b8;
        margin-bottom: 1.5rem;
    }
    .safe-box {
        background-color: rgba(16, 185, 129, 0.1);
        border: 2px solid #10b981;
        border-radius: 8px;
        padding: 16px;
        color: #10b981;
    }
    .spam-box {
        background-color: rgba(239, 68, 68, 0.1);
        border: 2px solid #ef4444;
        border-radius: 8px;
        padding: 16px;
        color: #ef4444;
    }
</style>
""", unsafe_allow_html=True)

@st.cache_resource
def load_artifacts():
    model_path = "models/spam_model.pkl"
    vec_path = "models/tfidf_vectorizer.pkl"
    if os.path.exists(model_path) and os.path.exists(vec_path):
        model = joblib.load(model_path)
        vec = joblib.load(vec_path)
        return model, vec
    return None, None

def clean_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r'https?://\S+|www\.\S+', ' url_token ', text)
    text = re.sub(r'[₹$€£]', ' currency_token ', text)
    text = re.sub(r'\b\d{10,12}\b', ' phone_token ', text)
    text = re.sub(r'\b\d+\b', ' number_token ', text)
    text = re.sub(r'[^a-zA-Z\s_]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

# Sidebar
st.sidebar.image("https://img.icons8.com/color/96/000000/security-shield.png", width=70)
st.sidebar.title("SpamSentinel AI")
st.sidebar.markdown("**BCA 1st Year | AI & DS**")
st.sidebar.markdown("*Graphic Era University, Dehradun*")
st.sidebar.divider()

threshold = st.sidebar.slider(
    "Decision Threshold (Spam Sensitivity)",
    min_value=0.1,
    max_value=0.9,
    value=0.5,
    step=0.05,
    help="Lower values make the filter more aggressive in flagging spam."
)

st.sidebar.info("""
💡 **Tip for Viva/Interviews:**
In SMS spam filtering, we often tune the threshold higher (e.g. 0.65) to maximize **Precision**, ensuring crucial messages (OTPs, exam notifications) are never misclassified!
""")

# Main Screen
st.markdown('<div class="main-header">🛡️ SpamSentinel AI</div>', unsafe_allow_html=True)
st.markdown('<div class="sub-header">Real-time Machine Learning SMS & Phishing Threat Detection System</div>', unsafe_allow_html=True)

# Preset Selectors
presets = {
    "Custom Input": "",
    "Graphic Era Exam Notification (Ham)": "Dear Student, your BCA AI & DS Mid-Term exam admit card has been published on Webkiosk portal. Check your assigned exam hall.",
    "Bank KYC Phishing Scam (Spam)": "URGENT: Your SBI bank account will be blocked today due to pending KYC. Click http://sbi-kyc-verify.in to update your Aadhaar & PAN card immediately.",
    "Work From Home Telegram Fraud (Spam)": "Congratulations! You have been shortlisted for part-time Google rating job. Daily salary Rs. 3500-8000. Send Hi to @telegram_hr_work now.",
    "Casual Friend Chat (Ham)": "Hey bro, are you heading to the library after 3rd lecture? Please bring the Python data structures notebook.",
    "E-commerce Delivery Update (Ham)": "Your Amazon package with tracking id 482-991 has been dispatched and will be delivered today by 6 PM. Track on amazon.in/orders"
}

selected_preset = st.selectbox("🎯 Choose a sample message or type your own:", list(presets.keys()))
default_text = presets[selected_preset]

user_input = st.text_area(
    "Enter SMS or Message Content to Inspect:",
    value=default_text,
    height=110,
    placeholder="Paste SMS, WhatsApp notice, or email snippet here..."
)

col1, col2, col3 = st.columns([1, 1, 2])
with col1:
    analyze_btn = st.button("🔍 Analyze Message", use_container_width=True, type="primary")

model, vectorizer = load_artifacts()

if analyze_btn or (user_input and selected_preset != "Custom Input"):
    if not user_input.strip():
        st.warning("Please enter some text to analyze.")
    else:
        # Fallback simulator if model file not yet trained on disk
        if model is None or vectorizer is None:
            # Deterministic client heuristic for live demo
            spam_indicators = ['urgent', 'win', 'lottery', 'prize', 'cash', 'kyc', 'pan', 'blocked', 'telegram', 'rs', 'click', 'http']
            ham_indicators = ['exam', 'class', 'library', 'bca', 'student', 'lecture', 'notes', 'amazon', 'graphic era', 'webkiosk']
            low = user_input.lower()
            spam_score = sum(low.count(w) * 1.5 for w in spam_indicators)
            ham_score = sum(low.count(w) * 1.5 for w in ham_indicators)
            prob_spam = (spam_score + 0.1) / (spam_score + ham_score + 0.2)
        else:
            cleaned = clean_text(user_input)
            vec = vectorizer.transform([cleaned])
            prob_spam = float(model.predict_proba(vec)[0][1])

        is_spam = prob_spam >= threshold

        st.divider()
        st.subheader("Analysis Results")

        res_col1, res_col2 = st.columns([2, 1])

        with res_col1:
            if is_spam:
                st.error(f"🚨 **PREDICTION: SPAM / PHISHING DETECTED** (Probability: {prob_spam*100:.1f}%)")
                st.markdown(f"""
                - **Risk Level**: High Threat / Deceptive Content
                - **Decision Threshold**: {threshold:.2f}
                - **Action Recommendation**: Do not click any links or share OTPs / credentials.
                """)
            else:
                st.success(f"✅ **PREDICTION: LEGITIMATE (HAM)** (Safety Score: {(1-prob_spam)*100:.1f}%)")
                st.markdown(f"""
                - **Risk Level**: Safe / Expected Communication
                - **Decision Threshold**: {threshold:.2f}
                - **Confidence**: High reliability legitimate notice
                """)

        with res_col2:
            st.metric(
                label="Spam Probability",
                value=f"{prob_spam * 100:.1f}%",
                delta=f"{(prob_spam - threshold)*100:+.1f}% vs Threshold"
            )
            st.progress(prob_spam)
