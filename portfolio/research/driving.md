# Rash driving detection

**B.Tech thesis · IIT Roorkee · July 2025 – May 2026**

How quickly can a phone detect an unsafe maneuver from motion sensors alone? I built a real-time detector for two events, sudden acceleration and lane drift.

## From sensor data to events

I built a pipeline for labeling streams from a smartphone’s accelerometer and gyroscope. Both streams matter because changes in acceleration and orientation describe different parts of a maneuver.

## Choosing a model for a phone

I benchmarked an LSTM against a random forest. The LSTM models how the signal changes over time, while the random forest provided a comparison against a different model family. I evaluated accuracy alongside inference latency because a warning that arrives too late is of little use to a driver.

**Tools** · Python, PyTorch, LSTM, Random Forest

[Back to my portfolio](https://alind1007.github.io/3D-World/portfolio/#projects)
