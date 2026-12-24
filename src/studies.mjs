import { projects } from './projects.mjs'
import { icon } from './layout.mjs'

// Each flow describes the documented data or control path, not a deployment topology.
const cases = {
  examvision:{
    title:'How a deduction gets reviewed',
    flow:[['Exam & solution','Import and match'],['Rubric version','Teacher approval'],['Grading run','Question by question'],['Review queue','Teacher decision']],
    challenge:'A teacher needs to distinguish an incorrect answer from a misread scan. Both can lead to the same suggested mark.',
    design:'I kept the extracted answer editable alongside the marking criteria. A teacher can correct the text and request another grading pass, or adjust the marks and record a reason. Changes to an approved rubric create another version.',
    scope:'I used synthetic papers and mock model responses to check edited answers, repeated grading requests and saved progress after a database reload. These checks exercise the workflow. They don’t measure accuracy on real student handwriting.',
    image:['examvision-review.png',832,493,'ExamVision question review showing two satisfied criteria and one missing formula.','Question review in ExamVision, rendered locally with a synthetic answer and mock grading data.']
  },
  paddlecourt:{
    title:'From available slot to active session',
    flow:[['Court & time','Check availability'],['Reservation','Store in PostgreSQL'],['Confirmation','Notify by email'],['Session','Track time left']],
    challenge:'A player checks availability before booking. Once play starts, the same player needs to see how much time remains.',
    design:'I used Node.js to handle reservations and PostgreSQL to store the booking record. Email gives the player a confirmation they can refer to away from the court. The timer shows the remaining time during play.',
    scope:'The sample below the court diagram reserves a fictional slot, starts a countdown and lets you reset it. It demonstrates the browser interaction only. It doesn’t test concurrent bookings or email delivery.'
  },
  rover:{
    title:'Which command reaches the rover?',
    flow:[['Synthetic LiDAR','Obstacle readings'],['Avoidance logic','Autonomous turn'],['Command choice','Keyboard override'],['Rover model','Velocity command']],
    challenge:'An obstacle can trigger a turn just as an operator takes control. The two command sources need a clear priority.',
    design:'I described the rover’s links, joints and sensor frames in Xacro and checked their transforms in ROS 2. I gave keyboard commands priority so the operator could interrupt an autonomous movement.',
    scope:'I supplied synthetic LiDAR scans to exercise obstacle avoidance, then checked that a keyboard command could take over. The diagram illustrates that handoff. Physical navigation and real sensor noise are outside this test.'
  },
  quadruped:{
    title:'From a foot position to three servo angles',
    flow:[['Foot target','Position per leg'],['ESP32-S3','Inverse kinematics'],['PCA9685','PWM outputs'],['Four legs','Three servos each']],
    challenge:'A foot target describes a position in space. Each servo accepts a single command, and the same joint can turn in opposite directions on mirrored legs.',
    design:'I built the chassis in SolidWorks and modeled leg motion in MATLAB. Each leg has hip roll, hip pitch and knee pitch. My C++ firmware computes the three angles, applies a direction and offset for each channel, and sends pulse widths to the 16-channel driver. A Wi-Fi interface supplies movement commands.',
    scope:'The kinematic model relates joint angles to foot position. The rendering shows the geometry of the prototype. Balance and walking performance would require separate physical tests.',
    image:['quadruped.webp',1200,750,'Four-legged chassis with articulated hip, thigh and calf links.','CAD rendering from my SolidWorks assembly’s URDF and individual link meshes.']
  },
  phantom:{
    title:'Controlling an arm with a wearable sensor',
    flow:[['Hand movement','Wearable input'],['MPU-6050','Sensor readings'],['ESP-NOW','Wireless commands'],['Arm','Three servo joints']],
    challenge:'The wearable senses hand movement, while the arm needs a separate command for each of its three joints.',
    design:'I built a three-joint arm and mapped readings from the wearable MPU-6050 to servo commands on ESP32 hardware. ESP-NOW carries those commands wirelessly between the wearable and the arm.',
    scope:'The prototype demonstrates gesture control. I have no measured latency or positioning accuracy to report. The interactive arm at the top of this page is a separate concept illustration.'
  }
}

export function study(key,index=false){
  const data=cases[key], p=projects[key]
  const image=data.image
  const body=`<div class="case-body">
    <div class="mono">Engineering case study</div><h4>${data.title}</h4>
    <p class="tools">${p.tools}</p>
    <ol class="architecture" aria-label="${p.name} system flow">${data.flow.map(([name,desc],i)=>`<li><strong>${name}</strong>${desc}${i<3?icon('right'):''}</li>`).join('')}</ol>
    <div class="case-content">
      <div><h5>Engineering challenge</h5><p>${data.challenge}</p><h5>What I built</h5><p>${data.design}</p></div>
      <div><h5>Scope and limitations</h5><p>${data.scope}</p>
      ${image?`<figure><a href="/${image[0]}" aria-label="Enlarge ${p.name} image"><img loading="lazy" decoding="async" src="/${image[0]}" width="${image[1]}" height="${image[2]}" alt="${image[3]}"></a><figcaption>${image[4]}</figcaption></figure>`:''}</div>
    </div></div>`
  return index?body:`<details class="case" id="${key}-study"><summary>Engineering case study ${icon('plus')}</summary>${body}</details>`
}
