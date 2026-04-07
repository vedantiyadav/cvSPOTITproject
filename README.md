🚦 Smart Traffic Violation Detection System

📌 Overview
This project is an AI-based system that detects traffic violations from images and videos. It uses computer vision techniques to identify vehicles, extract number plates, and detect rule violations.

---

🎯 Features
- Detect vehicles from image/video input
- Identify number plates
- Detect traffic violations:
  - No Helmet (for two-wheelers)
  - Traffic Signal Violation
  - Wrong Lane Driving
- Real-time processing using AI

---

🧠 Tech Stack
- **Frontend:** React / HTML / CSS
- **Backend:** Flask (Python)
- **AI Model:** YOLOv8 (Object Detection)
- **Libraries:** OpenCV, NumPy

---

⚙️ How It Works
1. User uploads an image or video
2. Backend processes input using YOLO model
3. Objects (vehicles, helmet, signals) are detected
4. Violations are identified
5. Output displays vehicle number plate + violation type

---

▶️ How to Run
1. Clone the repository
2. Install dependencies
3. Run backend server
4. Run frontend
5. Upload image/video for detection

---

📌 Future Improvements
- Live CCTV integration
- Automatic fine generation
- Cloud deployment
- Higher accuracy models

---

👨‍💻 Author
Developed as a Computer Vision project
