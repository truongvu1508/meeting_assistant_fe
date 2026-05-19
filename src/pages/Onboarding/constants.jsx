import {
  ProjectOutlined,
  MessageOutlined,
  CalendarOutlined,
  FileTextOutlined,
  BugOutlined,
  VideoCameraOutlined,
  ShopOutlined,
  ApiOutlined,
  BarChartOutlined,
  SoundOutlined,
  RobotOutlined,
  SendOutlined,
  NotificationOutlined,
} from '@ant-design/icons';

export const INDUSTRIES = ['Technology', 'Healthcare', 'Education', 'Finance', 'Creative', 'Other'];

export const MEMBER_ROLES = [
  'admin', 'member', 'viewer', 'project_manager', 'developer', 'designer',
];

export const STEPS = [
  { id: 1, label: 'Company Profile',  sub: 'Tell us about your company' },
  { id: 2, label: 'Add First Member', sub: 'Invite a key stakeholder'   },
  { id: 3, label: 'Integrations',     sub: 'Connect your tools'         },
];

export const INTEGRATIONS = [
  {
    id: 'trello',
    name: 'Trello',
    icon: <ProjectOutlined style={{ fontSize: 20, color: '#0052CC' }} />,
    bg: '#EBF2FF',
    description: 'Sync meeting action items to Trello boards automatically.',
  },
  {
    id: 'google_calendar',
    name: 'Google Calendar',
    icon: <CalendarOutlined style={{ fontSize: 20, color: '#1A73E8' }} />,
    bg: '#E8F0FE',
    description: 'Auto-schedule and sync meetings from your calendar.',
  },
];

export const LEFT_CONTENT = [
  {
    heading: 'Set up your\nworkspace',
    sub: "Brand and configure your company so MeetingAI can personalize your experience.",
    features: [
      { icon: <ShopOutlined    style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Brand with your company logo'  },
      { icon: <ApiOutlined     style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Configure Trello integration'   },
      { icon: <BarChartOutlined style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Set your industry & team size' },
    ],
  },
  {
    heading: 'Collaborate with\nVoice Recognition',
    sub: 'MeetingAI distinguishes voices to give accurate speaker attribution and personalized action items.',
    features: [
      { icon: <SoundOutlined style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Speaker diarization per member'    },
      { icon: <RobotOutlined style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Smart task assignment from voice'  },
      { icon: <SendOutlined  style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Voice calibration invite by email' },
    ],
  },
  {
    heading: 'Connect your\nfavorite tools',
    sub: 'Integrate with the apps your team already uses for a seamless workflow.',
    features: [
      { icon: <ProjectOutlined      style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Sync action items to Trello'        },
      { icon: <NotificationOutlined style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Receive email notifications'     },
      { icon: <CalendarOutlined     style={{ fontSize: 16, color: '#1f108e' }} />, text: 'Auto-schedule with Google Calendar' },
    ],
  },
];

export const STEP_TITLES = [
  'Company Profile',
  'Add First Member',
  'Integrations',
];

export const STEP_SUBTITLES = [
  'Configure your workspace details and Trello integration.',
  'Invite a key stakeholder with voice recognition.',
  'Connect the tools your team relies on.',
];

export const LOADING_LABELS = ['Creating workspace…', 'Adding member…', 'Finishing…'];
export const CTA_LABELS     = ['Continue',            'Add & Continue', 'Finish Setup'];