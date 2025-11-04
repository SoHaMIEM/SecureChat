import pickle
import string
import nltk
import os
from pathlib import Path

# Download NLTK data
nltk.download('punkt_tab', quiet=True)
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)

from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer

ps = PorterStemmer()

# Get the directory where this file is located
BASE_DIR = Path(__file__).resolve().parent




def transform_text(text):
    text = text.lower()
    text = nltk.word_tokenize(text)
    y = []

    for i in text:
        if i.isalnum():
            y.append(i)
        
    text = y[:]
    y.clear()
    for i in text:
        if i not in stopwords.words('english') and i not in string.punctuation:
            y.append(i)
    text = y[:]
    y.clear()
    for i in text:
        y.append(ps.stem(i))
    return " ".join(y)


# Load pickle files using absolute paths
tfidf = pickle.load(open(BASE_DIR / 'vectorizer.pkl','rb'))

model = pickle.load(open(BASE_DIR / 'model.pkl','rb'))

def predict_spam_message(message : str):
    # 1. Preprocess
    transformed_sms = transform_text(message)
    # 2. Vectorize
    vector_input = tfidf.transform([transformed_sms])
    # 3. Predict
    result = model.predict(vector_input)[0]
    # 4. Display
    if result == 1:
        return "SPAM"
    else:
        return "HAM"
    

if __name__  == '__main__':
    text = ""
    with open('message2.txt','r',encoding='utf-8') as f:
        text = f.read()
    
    prediction = predict_spam_message(text)
    print(f"\n\n\n\nPrediction is : {prediction}")
    
   
