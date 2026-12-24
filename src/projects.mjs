export const github = 'https://github.com/70177756-creator'
export const email = 'saimsandhu132@gmail.com'
export const semester = 'fifth-semester'
export const courses = ['Numerical Computing with Python','Object-Oriented Design','Exploratory Data Analysis','Linux Fundamentals','Introduction to Robotics','Robotic Sensors & Actuators','Linear Algebra and Differential Equations']
export const projects = {
  examvision: {
    name: 'ExamVision AI', field:'Applied AI', tools:'Next.js · TypeScript · PostgreSQL',
    live:'https://examvision.saimsandhu.me', repo:github+'/examvision-ai',
    lead:'A suggested grade is only useful if a teacher can see why a student lost a mark.',
    work:[
      'I built a grading workflow that turns exam papers and official solutions into rubrics. Teachers edit and approve the criteria before grading begins.',
      'An NVIDIA language model suggests a score and explains each deduction. Teachers can check the evidence and change marks before publishing.',
      'I versioned rubrics in PostgreSQL and saved progress after each question so an interrupted run could resume.',
      'I tested the workflow with synthetic answers and mock services to keep student work out of automated tests.'
    ]
  },
  paddlecourt: {
    name:'Paddlecourt', field:'Web application', tools:'Node.js · PostgreSQL · Vercel',
    lead:'Players need to know when a court is free and how much time is left in a session.',
    work:[
      'I built and deployed a reservation platform that tracks court availability, stores bookings in PostgreSQL and times active sessions.',
      'I added email notifications for reservations.'
    ]
  },
  rover: {
    name:'ROS 2 mobile rover', field:'Robotics', tools:'Python · ROS 2 Humble · URDF · Xacro',
    lead:'What happens when an operator needs to take over while the rover is avoiding an obstacle?',
    work:[
      'I modeled the rover’s links, joints and sensor frames in Xacro and verified their transforms in ROS 2.',
      'I tested obstacle avoidance with synthetic LiDAR scans and verified that keyboard input could override autonomous velocity commands.'
    ]
  },
  quadruped:{
    name:'12-DOF quadruped prototype', tools:'C++ · ESP32-S3 · PCA9685',
    work:['I designed a four-legged chassis in SolidWorks with three servo joints per leg. I modeled the relationship between joint angles and foot position in MATLAB.',
      'I wrote ESP32 firmware to convert angles into PWM signals on a 16-channel servo driver and built a Wi-Fi interface for movement commands.']
  },
  phantom:{
    name:'Phantom Arm', tools:'Arduino · ESP32 · ESP-NOW',
    work:['I built a three-joint arm controlled by hand gestures. I mapped readings from a wearable MPU-6050 sensor to servo commands sent over ESP-NOW.']
  },
  tennis:{
    name:'Grand Slam tennis analytics', tools:'Python · pandas · Streamlit', repo:github+'/grand-slam-analytics',
    work:['I built an interactive dashboard to explore historical Grand Slam results and compare player records across tournaments.']
  },
  analysis:{
    name:'Image classification and text analysis', tools:'Python · CNNs · spaCy',
    work:['I trained a convolutional neural network to classify handwritten digits from MNIST. In a separate project, I extracted named entities with spaCy and represented documents using TF-IDF.']
  },
  suspension:{
    name:'Quarter-car suspension model', tools:'MATLAB · Simulink',
    work:['I modeled a two-degree-of-freedom suspension system to study how damping affects body motion and settling time after a road disturbance.']
  },
  power:{
    name:'Dual-polarity bench power supply', tools:'KiCad',
    work:['I designed the schematic and printed circuit board for an adjustable regulated power supply with positive and negative voltage rails for electronics experiments.']
  }
}
export const workflow = [
  ['Import','Bring in the exam paper and official solutions. These define the questions and the expected answers.'],
  ['Approve rubric','Edit the criteria and allocate marks. The approved rubric is saved as a version in PostgreSQL.'],
  ['Grade','The model checks each response against the rubric and explains the marks it suggests. Progress is saved after each question.'],
  ['Teacher review','Compare the answer with the evidence for each deduction. Keep the suggestion or adjust the mark.'],
  ['Publish','Release results once the teacher has checked the marks. The teacher makes the final decision.']
]
