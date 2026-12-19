# Prophet: previsão com intervalo de incerteza (pip install prophet pandas)
import pandas as pd
from prophet import Prophet
df = pd.DataFrame({'ds': datas, 'y': valores})            # ds: datetime, y: métrica
m = Prophet(interval_width=0.99, daily_seasonality=True, weekly_seasonality=True)
m.fit(df)
prev = m.predict(df[['ds']])
anomalias = df[(df.y > prev.yhat_upper) | (df.y < prev.yhat_lower)]

# Isolation Forest: várias métricas juntas (pip install scikit-learn)
from sklearn.ensemble import IsolationForest
X = pd.DataFrame({'latencia_p95': p95, 'taxa_5xx': erros, 'cpu': cpu})
modelo = IsolationForest(contamination=0.01, random_state=0).fit(X)
rotulos = modelo.predict(X)                                # -1 = anomalia
escores = modelo.score_samples(X)                          # menor = mais anômalo
