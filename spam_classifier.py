"""
SpamSentinel AI - Model Training & Evaluation Pipeline
BCA AI & DS - Graphic Era University
"""

import os
import re
import joblib
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

def clean_text(text: str) -> str:
    """Preprocess raw SMS text: lowercase, strip URLs, keep alphanumeric and key indicators."""
    text = str(text).lower()
    text = re.sub(r'https?://\S+|www\.\S+', ' url_token ', text)
    text = re.sub(r'[₹$€£]', ' currency_token ', text)
    text = re.sub(r'\b\d{10,12}\b', ' phone_token ', text)
    text = re.sub(r'\b\d+\b', ' number_token ', text)
    text = re.sub(r'[^a-zA-Z\s_]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def train_spam_model(data_path="dataset.csv", model_dir="./models"):
    """Train Multinomial Naive Bayes on TF-IDF features and export serialized artifacts."""
    print("=" * 60)
    print("🛡️ SpamSentinel AI - Training Pipeline Initializing...")
    print("=" * 60)

    # 1. Load Dataset
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Dataset not found at {data_path}")

    df = pd.read_csv(data_path)
    print(f"[*] Loaded dataset with {len(df)} records.")
    print(f"[*] Class distribution:\n{df['label'].value_counts()}")

    # 2. Text Preprocessing
    print("[*] Preprocessing text data...")
    df['cleaned_text'] = df['text'].apply(clean_text)

    X = df['cleaned_text']
    y = df['label'].map({'ham': 0, 'spam': 1})

    # 3. Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"[*] Train set size: {len(X_train)} | Test set size: {len(X_test)}")

    # 4. TF-IDF Vectorization
    print("[*] Vectorizing with TF-IDF (unigrams & bigrams)...")
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=3500,
        stop_words='english',
        sublinear_tf=True
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # 5. Model Training (Multinomial Naive Bayes)
    print("[*] Fitting Multinomial Naive Bayes with Laplace Smoothing (alpha=0.1)...")
    model = MultinomialNB(alpha=0.1)
    model.fit(X_train_vec, y_train)

    # 6. Evaluation
    y_pred = model.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)

    print("\n" + "=" * 30 + " EVALUATION REPORT " + "=" * 30)
    print(f"Accuracy  : {acc * 100:.2f}%")
    print(f"Precision : {prec * 100:.2f}%")
    print(f"Recall    : {rec * 100:.2f}%")
    print(f"F1-Score  : {f1 * 100:.2f}%")
    print("=" * 79)
    print("\nClassification Details:")
    print(classification_report(y_test, y_pred, target_names=['Ham (Safe)', 'Spam']))

    # 7. Export Model and Vectorizer
    os.makedirs(model_dir, exist_ok=True)
    model_path = os.path.join(model_dir, "spam_model.pkl")
    vec_path = os.path.join(model_dir, "tfidf_vectorizer.pkl")

    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vec_path)
    print(f"[+] Serialized model saved to: {model_path}")
    print(f"[+] Serialized vectorizer saved to: {vec_path}")
    print("\nTraining complete! Ready to launch Streamlit UI via 'streamlit run app.py'")

def predict_single_message(message: str, model_path="models/spam_model.pkl", vec_path="models/tfidf_vectorizer.pkl"):
    """Quick CLI inference test."""
    model = joblib.load(model_path)
    vectorizer = joblib.load(vec_path)

    cleaned = clean_text(message)
    vec = vectorizer.transform([cleaned])
    prob_spam = model.predict_proba(vec)[0][1]
    is_spam = prob_spam >= 0.5

    verdict = "SPAM" if is_spam else "HAM (SAFE)"
    confidence = prob_spam if is_spam else (1.0 - prob_spam)

    print(f"\nInput Message: '{message}'")
    print(f"Verdict      : {verdict}")
    print(f"Confidence   : {confidence * 100:.1f}%")
    print(f"Spam Prob    : {prob_spam * 100:.1f}%")

if __name__ == "__main__":
    train_spam_model()
    # Test sample inference
    test_sample = "URGENT! Graphic Era student account alert: click http://bit.ly/claim to win Rs 50000 bonus"
    predict_single_message(test_sample)
