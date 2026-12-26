# Skyview Capital

**Stock forecasting platform · July – November 2024**

I built a seven-day stock direction forecaster that combined price indicators with embeddings of news sentiment. A vector database stored the embeddings for the LSTM forecasting pipeline.

## What I measured

The model reached 87% directional accuracy in my project evaluation. This measures how often the prediction got the direction of movement right. It does not measure the size of that movement or financial returns.

## Serving predictions

I served the forecasts from Python microservices behind a MERN application. The system served over 100 concurrent users. Caching repeated results and batching requests reduced API load by 40%.

**Tools** · LSTM, vector search, Python, MongoDB, Express, React, Node.js

[Back to my portfolio](https://alind1007.github.io/3D-World/portfolio/#projects)
