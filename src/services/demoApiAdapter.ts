import type { AxiosRequestConfig } from 'axios';

/**
 * Standalone Client-Side Demo API Adapter for TNU HRMS Module III.
 * Enables full interactive evaluation of all 11 institutional roles and workflows
 * on static hosts (such as GitHub Pages) when no live Express/PostgreSQL backend is connected.
 */

const STORAGE_KEY = 'tnu_hrms_demo_state_v1';

export interface DemoUserRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  name: string;
  email: string;
  role: string;
  departmentId: string;
  departmentCode: string;
  departmentName: string;
  designation: string;
  employeeType: 'FACULTY' | 'GROUP_D' | 'GENERAL';
  dateOfJoining: string;
  reportingAuthorityId: string | null;
  hodId: string | null;
  employmentStatus: string;
  probationCompleted: boolean;
  lastAppraisalDate: string;
  demoPassword: string;
  deanScopes?: Array<{
    schoolName: string;
    departmentId: string;
    department: { departmentCode: string; departmentName: string };
  }>;
}

function createInitialState() {
  const departments = [
    { id: 'dept-cse', departmentCode: 'CSE', departmentName: 'Computer Science & Engineering', name: 'Computer Science & Engineering', hodEmployeeId: 'HOD001' },
    { id: 'dept-ece', departmentCode: 'ECE', departmentName: 'Electronics & Communication Engineering', name: 'Electronics & Communication Engineering', hodEmployeeId: 'FAC004' },
    { id: 'dept-adm', departmentCode: 'Administration', departmentName: 'Central University Administration', name: 'Central University Administration', hodEmployeeId: 'VP001' },
    { id: 'dept-mnt', departmentCode: 'Maintenance', departmentName: 'Campus Estate & Engineering Maintenance', name: 'Campus Estate & Engineering Maintenance', hodEmployeeId: 'RA002' },
  ];

  const users: DemoUserRecord[] = [
    {
      id: 'usr-mgmt-001',
      employeeId: 'MGMT001',
      employeeCode: 'MGMT001',
      name: 'Dr. P. K. Ghosh',
      email: 'vc@neotiauniversity.edu.in',
      role: 'MANAGEMENT',
      departmentId: 'dept-adm',
      departmentCode: 'Administration',
      departmentName: 'Central University Administration',
      designation: 'Vice Chancellor & Board Member',
      employeeType: 'GENERAL',
      dateOfJoining: '2020-01-15',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-adm-001',
      employeeId: 'ADM001',
      employeeCode: 'ADM001',
      name: 'Rajesh Singha',
      email: 'admin.hrms@neotiauniversity.edu.in',
      role: 'ADMIN',
      departmentId: 'dept-adm',
      departmentCode: 'Administration',
      departmentName: 'Central University Administration',
      designation: 'Chief Information Officer & Systems Head',
      employeeType: 'GENERAL',
      dateOfJoining: '2021-08-01',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-dean-001',
      employeeId: 'DEAN001',
      employeeCode: 'DEAN001',
      name: 'Prof. Manas Mukherjee',
      email: 'dean.set@neotiauniversity.edu.in',
      role: 'DEAN',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'Dean, School of Engineering & Technology',
      employeeType: 'FACULTY',
      dateOfJoining: '2019-07-01',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
      deanScopes: [
        {
          schoolName: 'School of Engineering & Technology',
          departmentId: 'dept-cse',
          department: { departmentCode: 'CSE', departmentName: 'Computer Science & Engineering' },
        },
        {
          schoolName: 'School of Engineering & Technology',
          departmentId: 'dept-ece',
          department: { departmentCode: 'ECE', departmentName: 'Electronics & Communication Engineering' },
        },
      ],
    },
    {
      id: 'usr-vp-001',
      employeeId: 'VP001',
      employeeCode: 'VP001',
      name: 'Col. Alok Roy',
      email: 'vp.admin@neotiauniversity.edu.in',
      role: 'VP_ADMIN',
      departmentId: 'dept-adm',
      departmentCode: 'Administration',
      departmentName: 'Central University Administration',
      designation: 'Vice President (Administration & Infrastructure)',
      employeeType: 'GENERAL',
      dateOfJoining: '2020-03-10',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-hr-001',
      employeeId: 'HR001',
      employeeCode: 'HR001',
      name: 'Priya Sharma',
      email: 'priya.sharma@neotiauniversity.edu.in',
      role: 'HR',
      departmentId: 'dept-adm',
      departmentCode: 'Administration',
      departmentName: 'Central University Administration',
      designation: 'Lead HR Operations & Compliance',
      employeeType: 'GENERAL',
      dateOfJoining: '2021-02-01',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-hod-001',
      employeeId: 'HOD001',
      employeeCode: 'HOD001',
      name: 'Dr. Sujit Chatterjee',
      email: 'hod.cse@neotiauniversity.edu.in',
      role: 'HOD',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'Professor & Head of Department',
      employeeType: 'FACULTY',
      dateOfJoining: '2018-08-01',
      reportingAuthorityId: 'usr-dean-001',
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-ra-001',
      employeeId: 'RA001',
      employeeCode: 'RA001',
      name: 'Prof. Amitava Roy',
      email: 'amitava.roy@neotiauniversity.edu.in',
      role: 'REPORTING_AUTHORITY',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'Professor & PG Academic Coordinator',
      employeeType: 'FACULTY',
      dateOfJoining: '2020-08-01',
      reportingAuthorityId: 'usr-hod-001',
      hodId: 'usr-hod-001',
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-ra-002',
      employeeId: 'RA002',
      employeeCode: 'RA002',
      name: 'Sunil Kumar Banerjee',
      email: 'sunil.banerjee@neotiauniversity.edu.in',
      role: 'REPORTING_AUTHORITY',
      departmentId: 'dept-mnt',
      departmentCode: 'Maintenance',
      departmentName: 'Campus Estate & Engineering Maintenance',
      designation: 'Estate Supervisor & Maintenance Incharge',
      employeeType: 'GENERAL',
      dateOfJoining: '2019-11-01',
      reportingAuthorityId: 'usr-vp-001',
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-fac-001',
      employeeId: 'FAC001',
      employeeCode: 'FAC001',
      name: 'Dr. Rahul Sen',
      email: 'rahul.sen@neotiauniversity.edu.in',
      role: 'FACULTY',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'Associate Professor (Computer Science)',
      employeeType: 'FACULTY',
      dateOfJoining: '2021-08-01',
      reportingAuthorityId: 'usr-ra-001',
      hodId: 'usr-hod-001',
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-emp-001',
      employeeId: 'EMP001',
      employeeCode: 'EMP001',
      name: 'Subhashish Das',
      email: 'subhashish.das@neotiauniversity.edu.in',
      role: 'EMPLOYEE',
      departmentId: 'dept-adm',
      departmentCode: 'Administration',
      departmentName: 'Central University Administration',
      designation: 'Assistant Administrative Officer',
      employeeType: 'GENERAL',
      dateOfJoining: '2022-04-01',
      reportingAuthorityId: 'usr-vp-001',
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-gd-001',
      employeeId: 'GD001',
      employeeCode: 'GD001',
      name: 'Ramesh Das',
      email: 'ramesh.das@neotiauniversity.edu.in',
      role: 'EMPLOYEE',
      departmentId: 'dept-mnt',
      departmentCode: 'Maintenance',
      departmentName: 'Campus Estate & Engineering Maintenance',
      designation: 'Senior Lab Attendant & Workshop Assistant',
      employeeType: 'GROUP_D',
      dateOfJoining: '2021-06-15',
      reportingAuthorityId: 'usr-ra-002',
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-coord-001',
      employeeId: 'COORD001',
      employeeCode: 'COORD001',
      name: 'Dr. Ananya Guha',
      email: 'ananya.guha@neotiauniversity.edu.in',
      role: 'ECM_COORDINATOR',
      departmentId: 'dept-adm',
      departmentCode: 'Administration',
      departmentName: 'Central University Administration',
      designation: 'Assistant Registrar & Academic Secretariat',
      employeeType: 'GENERAL',
      dateOfJoining: '2021-01-12',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-comm-001',
      employeeId: 'COMM001',
      employeeCode: 'COMM001',
      name: 'Prof. Debabrata Roy',
      email: 'debabrata.roy@jadavpuruniversity.in',
      role: 'ECM_COMMITTEE',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'External Expert (Professor, Jadavpur Univ)',
      employeeType: 'FACULTY',
      dateOfJoining: '2024-01-01',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-comm-002',
      employeeId: 'COMM002',
      employeeCode: 'COMM002',
      name: 'Dr. Indranil Sen',
      email: 'indranil.sen@iitkgp.ac.in',
      role: 'ECM_COMMITTEE',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'Subject Expert (Associate Professor, IIT KGP)',
      employeeType: 'FACULTY',
      dateOfJoining: '2024-01-01',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
    {
      id: 'usr-comm-003',
      employeeId: 'COMM003',
      employeeCode: 'COMM003',
      name: 'Dr. Sujit Chatterjee',
      email: 'ecm.internal@neotiauniversity.edu.in',
      role: 'ECM_COMMITTEE',
      departmentId: 'dept-cse',
      departmentCode: 'CSE',
      departmentName: 'Computer Science & Engineering',
      designation: 'Internal Committee Member & HoD',
      employeeType: 'FACULTY',
      dateOfJoining: '2018-08-01',
      reportingAuthorityId: null,
      hodId: null,
      employmentStatus: 'ACTIVE',
      probationCompleted: true,
      lastAppraisalDate: '2025-07-31',
      demoPassword: 'Password@123',
    },
  ];

  const cycles = [
    {
      id: 'cycle-2026-27',
      cycleCode: 'CYCLE-2026-27',
      name: 'Academic Year 2026–27 Cycle',
      academicYear: '2026–27',
      startDate: '2026-07-01T00:00:00.000Z',
      endDate: '2027-06-30T00:00:00.000Z',
      status: 'ACTIVE',
      requiresDeanReviewForFaculty: true,
      requiresDeanReviewForKRA: false,
    },
  ];

  const policy = {
    id: 'pol-default-2026',
    policyCode: 'DEFAULT_2026',
    kraGoalSettingDays: 30,
    quarterSubmissionDays: 15,
    groupDDueDay: 7,
    groupDGraceEndDay: 10,
    facultySelfAppraisalWorkingDays: 7,
    requiresDeanReviewForFaculty: true,
    requiresDeanReviewForAcademicKRA: false,
    requiredKRAWeight: 100.0,
    committeeMinimumMembers: 3,
    workingWeekDays: 5,
    isActive: true,
  };

  const holidays = [
    { id: 'hol-1', holidayDate: '2026-10-02', name: 'Gandhi Jayanti', academicYear: '2026-27' },
    { id: 'hol-2', holidayDate: '2026-10-18', name: 'Durga Puja Saptami', academicYear: '2026-27' },
    { id: 'hol-3', holidayDate: '2026-10-19', name: 'Durga Puja Ashtami', academicYear: '2026-27' },
    { id: 'hol-4', holidayDate: '2026-10-20', name: 'Durga Puja Nabami', academicYear: '2026-27' },
    { id: 'hol-5', holidayDate: '2026-10-21', name: 'Vijaya Dashami', academicYear: '2026-27' },
    { id: 'hol-6', holidayDate: '2026-11-09', name: 'Diwali', academicYear: '2026-27' },
    { id: 'hol-7', holidayDate: '2026-12-25', name: 'Christmas Day', academicYear: '2026-27' },
    { id: 'hol-8', holidayDate: '2027-01-26', name: 'Republic Day', academicYear: '2026-27' },
  ];

  const ratingRules = [
    { id: 'rr-1', appraisalType: 'FACULTY_ECM', minimumScore: 260, maximumScore: 300, category: 'Outstanding (Band A+)' },
    { id: 'rr-2', appraisalType: 'FACULTY_ECM', minimumScore: 220, maximumScore: 259, category: 'Very Good (Band A)' },
    { id: 'rr-3', appraisalType: 'FACULTY_ECM', minimumScore: 180, maximumScore: 219, category: 'Good (Band B)' },
    { id: 'rr-4', appraisalType: 'FACULTY_ECM', minimumScore: 140, maximumScore: 179, category: 'Satisfactory (Band C)' },
    { id: 'rr-5', appraisalType: 'FACULTY_ECM', minimumScore: 0, maximumScore: 139, category: 'Needs Improvement (Band D)' },
  ];

  const kras = [
    {
      id: 'kra-001',
      kraCode: 'KRA-2026-001',
      employeeId: 'usr-fac-001',
      employeeCode: 'FAC001',
      employeeName: 'Dr. Rahul Sen',
      appraisalCycleId: 'cycle-2026-27',
      domain: 'Teaching, Learning & Evaluation',
      title: 'Advanced Operating Systems & Cloud Computing Lab Curriculum Modernization',
      description: 'Upgrade lab curriculum to include containerization and Kubernetes hands-on modules.',
      kpi: 'Publish 4 lab manuals, achieve >85% student lab clearance rate, integrate CI/CD sandbox',
      target: '4 Modules',
      weightage: 25,
      evidenceRequired: true,
      status: 'APPROVED',
      managerRating: 4.8,
      managerComments: 'Exceptional curriculum update with positive student feedback.',
      createdAt: '2026-07-05T10:00:00.000Z',
    },
    {
      id: 'kra-002',
      kraCode: 'KRA-2026-002',
      employeeId: 'usr-fac-001',
      employeeCode: 'FAC001',
      employeeName: 'Dr. Rahul Sen',
      appraisalCycleId: 'cycle-2026-27',
      domain: 'Research, Publications & Consultancy',
      title: 'High-Impact Scopus/SCI Q1/Q2 Research Publications',
      description: 'Lead research in Edge Computing and distributed system latency reduction.',
      kpi: 'Publish at least 2 Q1/Q2 journal articles indexed in IEEE/ACM/Springer',
      target: '2 Publications',
      weightage: 30,
      evidenceRequired: true,
      status: 'APPROVED',
      managerRating: 4.9,
      managerComments: 'Two papers accepted in IEEE Transactions with impressive citation counts.',
      createdAt: '2026-07-05T10:15:00.000Z',
    },
    {
      id: 'kra-003',
      kraCode: 'KRA-2026-003',
      employeeId: 'usr-fac-001',
      employeeCode: 'FAC001',
      employeeName: 'Dr. Rahul Sen',
      appraisalCycleId: 'cycle-2026-27',
      domain: 'Institutional Governance & Accreditation',
      title: 'Institutional NBA & NAAC Criterion 6 Documentation Leadership',
      description: 'Spearhead documentation compliance for upcoming department accreditation cycle.',
      kpi: 'Complete 100% of Course Outcome (CO) - Program Outcome (PO) mapping matrices',
      target: '100% Mapping',
      weightage: 25,
      evidenceRequired: true,
      status: 'APPROVED',
      managerRating: 4.7,
      managerComments: 'Meticulous documentation verified during internal IQAC mock audit.',
      createdAt: '2026-07-05T10:30:00.000Z',
    },
    {
      id: 'kra-004',
      kraCode: 'KRA-2026-004',
      employeeId: 'usr-fac-001',
      employeeCode: 'FAC001',
      employeeName: 'Dr. Rahul Sen',
      appraisalCycleId: 'cycle-2026-27',
      domain: 'Student Mentorship & Placement',
      title: 'UG/PG Capstone Project Supervision & Hackathon Coaching',
      description: 'Mentor final-year teams for national innovation challenges and IEEE student chapters.',
      kpi: 'Guide 4 B.Tech capstone groups with >=2 national finalist placements',
      target: '4 Teams',
      weightage: 20,
      evidenceRequired: true,
      status: 'HR_VERIFICATION',
      managerRating: 4.6,
      managerComments: 'Strong student mentorship record; forwarded for HR verification.',
      createdAt: '2026-07-06T09:00:00.000Z',
    },
    {
      id: 'kra-005',
      kraCode: 'KRA-2026-005',
      employeeId: 'usr-emp-001',
      employeeCode: 'EMP001',
      employeeName: 'Subhashish Das',
      appraisalCycleId: 'cycle-2026-27',
      domain: 'Administrative Operations',
      title: 'Digitalization of Academic Senate & Examination Office Records',
      description: 'Digitize and index historical senate minutes and student clearance workflows.',
      kpi: 'Achieve <24h turnaround on student/faculty administrative requests',
      target: '100% Digitized',
      weightage: 50,
      evidenceRequired: true,
      status: 'APPROVED',
      managerRating: 4.5,
      managerComments: 'Consistent operational turnaround.',
      createdAt: '2026-07-08T11:00:00.000Z',
    },
    {
      id: 'kra-006',
      kraCode: 'KRA-2026-006',
      employeeId: 'usr-emp-001',
      employeeCode: 'EMP001',
      employeeName: 'Subhashish Das',
      appraisalCycleId: 'cycle-2026-27',
      domain: 'Compliance & Procurement',
      title: 'Audit-Ready Vendor & Asset Procurement Registry',
      description: 'Maintain quarterly purchase register reconciliation with central accounts.',
      kpi: 'Zero audit discrepancies across Q1–Q4 financial reconciliations',
      target: '0 Discrepancies',
      weightage: 50,
      evidenceRequired: true,
      status: 'MANAGER_REVIEW',
      managerRating: null,
      managerComments: null,
      createdAt: '2026-07-08T11:30:00.000Z',
    },
  ];

  const quarterlyReviews = [
    {
      id: 'qr-2026-q3-001',
      reviewCode: 'QR-2026-Q3-001',
      employeeId: 'usr-fac-001',
      appraisalCycleId: 'cycle-2026-27',
      quarter: 'Q3',
      status: 'APPROVED',
      overallEmployeeRating: 4.8,
      overallManagerRating: 4.8,
      employeeComments: 'Completed curriculum draft and submitted 2nd IEEE manuscript.',
      managerComments: 'Pleased with timely deliverables.',
      submittedAt: '2026-09-20T00:00:00.000Z',
      reviewedAt: '2026-09-25T00:00:00.000Z',
      items: [
        {
          id: 'qri-1',
          kraId: 'kra-001',
          kraTitle: 'Advanced Operating Systems & Cloud Computing Lab Curriculum Modernization',
          target: 'Lab modules draft',
          actualAchievement: '4 modules completed & piloted in CS302',
          achievementPercentage: 100,
          employeeRating: 5.0,
          managerRating: 5.0,
          employeeComments: 'All 4 Kubernetes lab handbooks published on LMS.',
          managerComments: 'Verified in CS302 lab.',
        },
        {
          id: 'qri-2',
          kraId: 'kra-002',
          kraTitle: 'High-Impact Scopus/SCI Q1/Q2 Research Publications',
          target: 'Manuscript submission',
          actualAchievement: '1 Paper published in IEEE Trans, 1 under revision',
          achievementPercentage: 90,
          employeeRating: 4.7,
          managerRating: 4.7,
          employeeComments: 'DOI indexed in Scopus.',
          managerComments: 'Strong Q1 publication quality.',
        },
      ],
    },
  ];

  const groupDAppraisals = [
    {
      id: 'gd-2026-09-001',
      appraisalCode: 'GD-2026-09-001',
      employeeId: 'usr-gd-001',
      employeeCode: 'GD001',
      employeeName: 'Ramesh Das',
      department: 'Maintenance',
      departmentName: 'Campus Estate & Engineering Maintenance',
      designation: 'Senior Lab Attendant & Workshop Assistant',
      month: 'September',
      year: 2026,
      reportingAuthorityId: 'usr-ra-002',
      reportingAuthorityName: 'Sunil Kumar Banerjee',
      totalScore: 43,
      percentage: 86,
      performanceGrade: 'Grade A (Very Good)',
      employeeRemarks: 'Ensured all equipment calibration was completed before daily practical sessions.',
      reviewerRemarks: 'Punctual, disciplined, and maintains the computer hardware laboratory impeccably.',
      vpRemarks: 'Approved. Recommended for annual performance incentive.',
      dueDate: '2026-10-07T00:00:00.000Z',
      graceEndDate: '2026-10-10T00:00:00.000Z',
      submittedAt: '2026-10-05T00:00:00.000Z',
      deadlineStatus: 'COMPLETED',
      status: 'VP_APPROVAL',
      employee: {
        id: 'usr-gd-001',
        employeeCode: 'GD001',
        name: 'Ramesh Das',
        designation: 'Senior Lab Attendant & Workshop Assistant',
        department: { departmentCode: 'Maintenance', departmentName: 'Campus Estate & Engineering Maintenance' },
        user: { name: 'Ramesh Das', email: 'ramesh.das@neotiauniversity.edu.in' },
      },
      criteria: [
        { id: 'gdc-1', criterion: 'Attendance & Punctuality', rating: 5, remarks: 'Never absent without prior sanctioned leave' },
        { id: 'gdc-2', criterion: 'Lab Equipment Maintenance & Cleanliness', rating: 5, remarks: 'Maintains zero dust on workstations' },
        { id: 'gdc-3', criterion: 'Task Execution Speed & Responsiveness', rating: 4, remarks: 'Resolves setup requests within 10 minutes' },
        { id: 'gdc-4', criterion: 'Adherence to Safety Standards & SOPs', rating: 4, remarks: 'Follows electrical safety checklists' },
        { id: 'gdc-5', criterion: 'Team Cooperation & Behavioral Integrity', rating: 5, remarks: 'Respectful with students and faculty' },
        { id: 'gdc-6', criterion: 'Energy Conservation & Power Lockdown', rating: 4, remarks: 'Turns off ACs and breakers daily' },
        { id: 'gdc-7', criterion: 'Consumables Stock Registry & Inventory', rating: 4, remarks: 'Maintains component checkout logs' },
        { id: 'gdc-8', criterion: 'Discipline, Uniform & Physical Demeanor', rating: 4, remarks: 'Always in university uniform with ID card' },
        { id: 'gdc-9', criterion: 'Overtime Readiness & Emergency Response', rating: 4, remarks: 'Supported during university convocation' },
        { id: 'gdc-10', criterion: 'Initiative & Campus Cleanliness Participation', rating: 5, remarks: 'Participates actively in Swachh Bharat drive' },
      ],
    },
  ];

  const groupDConsolidations = [
    {
      id: 'gdc-ann-2026-001',
      employeeId: 'usr-gd-001',
      employeeCode: 'GD001',
      employeeName: 'Ramesh Das',
      departmentName: 'Campus Estate & Engineering Maintenance',
      year: 2026,
      academicYear: '2026-27',
      monthsEvaluated: 9,
      averagePercentage: 86.4,
      finalGrade: 'Grade A (Very Good)',
      retentionRecommendation: 'RETENTION_CONFIRMED_WITH_INCENTIVE',
      managementRecommendation: 'Recommended for Annual Service Excellence Bonus & Contract Renewal.',
      hrRemarks: 'Attendance and lab audit records verified across all 9 evaluated months.',
      status: 'PENDING_APPROVAL',
      employee: {
        employeeCode: 'GD001',
        designation: 'Senior Lab Attendant & Workshop Assistant',
        user: { name: 'Ramesh Das' },
        department: { departmentName: 'Campus Estate & Engineering Maintenance' },
      },
    },
  ];

  const documents = [
    {
      id: 'doc-001',
      documentCode: 'DOC-2026-001',
      ownerId: 'usr-fac-001',
      ecmId: 'ecm-2026-001',
      category: 'TEACHING_FEEDBACK',
      originalName: 'Student_Feedback_Report_CS401.pdf',
      storedName: 'doc_1727850000001_feedback.pdf',
      mimeType: 'application/pdf',
      fileSize: 412800,
      verificationStatus: 'VERIFIED',
      verifiedById: 'usr-hod-001',
      verifiedByName: 'Dr. Sujit Chatterjee',
      verificationRemarks: 'Authenticated against University ERP Student Feedback records.',
      verifiedAt: '2026-09-12T00:00:00.000Z',
      sha256Checksum: 'a7f5d2b891e4c3012f8a4b7d6e9c0123456789abcdef0123456789abcdef0123',
    },
    {
      id: 'doc-002',
      documentCode: 'DOC-2026-002',
      ownerId: 'usr-fac-001',
      ecmId: 'ecm-2026-001',
      category: 'RESEARCH_DOI',
      originalName: 'IEEE_Transactions_Fog_Computing_2026.pdf',
      storedName: 'doc_1727850000002_ieee.pdf',
      mimeType: 'application/pdf',
      fileSize: 1258000,
      verificationStatus: 'VERIFIED',
      verifiedById: 'usr-hr-001',
      verifiedByName: 'Priya Sharma',
      verificationRemarks: 'Scopus indexing and UGC CARE List status authenticated.',
      verifiedAt: '2026-09-13T00:00:00.000Z',
      sha256Checksum: 'e4d909c290d0fb1ca068ffaddf22cbd0a7f5d2b891e4c3012f8a4b7d6e9c0199',
    },
  ];

  const ecms = [
    {
      id: 'ecm-2026-001',
      ecmCode: 'ECM-2026-001',
      facultyId: 'usr-fac-001',
      facultyName: 'Dr. Rahul Sen',
      facultyCode: 'FAC001',
      departmentName: 'Computer Science & Engineering',
      appraisalCycleId: 'cycle-2026-27',
      eligibilityStatus: 'ELIGIBLE',
      verificationStatus: 'VERIFIED',
      scheduledDate: '04 Oct 2026',
      scheduledTime: '11:00 AM – 01:30 PM',
      venue: 'Conf Room 2, Central Admin Block',
      status: 'SCORE_SUBMITTED',
      openedAt: '2026-09-01T00:00:00.000Z',
      dueAt: '2026-09-10T00:00:00.000Z',
      submittedAt: '2026-09-08T00:00:00.000Z',
      faculty: {
        id: 'usr-fac-001',
        employeeCode: 'FAC001',
        designation: 'Associate Professor (Computer Science)',
        user: { name: 'Dr. Rahul Sen', email: 'rahul.sen@neotiauniversity.edu.in' },
        department: { departmentCode: 'CSE', departmentName: 'Computer Science & Engineering' },
      },
      selfAppraisal: {
        id: 'sa-001',
        ecmId: 'ecm-2026-001',
        status: 'SUBMITTED',
        completionPercentage: 100,
        submittedAt: '2026-09-08T00:00:00.000Z',
        entries: [
          {
            id: 'sae-1',
            category: 'TEACHING_ACADEMIC',
            title: 'Classroom Instruction in Distributed Systems (CS401)',
            description: 'Delivered 54 lecture hours, achieved 98% pass percentage and 4.78/5.0 student feedback.',
            achievement: 'Student feedback rating: 4.78/5.0 across 72 registered candidates',
            claimedScore: 82,
            remarks: 'Verified by HoD via ERP feedback reports',
          },
          {
            id: 'sae-2',
            category: 'RESEARCH_PUBLICATIONS',
            title: 'Low-Latency Scheduling in Heterogeneous Fog Computing (IEEE Trans)',
            description: 'Lead author in peer-reviewed Q1 transaction with 3.2 impact factor.',
            achievement: 'DOI: 10.1109/TSC.2026.3190241, Index: Scopus / Web of Science',
            claimedScore: 78,
            remarks: 'Verified with published DOI proof',
          },
        ],
      },
      verifications: [
        {
          id: 'ver-1',
          ecmId: 'ecm-2026-001',
          documentId: 'doc-001',
          verifierId: 'usr-hod-001',
          verifierName: 'Dr. Sujit Chatterjee',
          category: 'TEACHING_ACADEMIC',
          status: 'VERIFIED',
          remarks: 'Teaching claims verified',
          document: documents[0],
        },
        {
          id: 'ver-2',
          ecmId: 'ecm-2026-001',
          documentId: 'doc-002',
          verifierId: 'usr-hr-001',
          verifierName: 'Priya Sharma',
          category: 'RESEARCH_PUBLICATIONS',
          status: 'VERIFIED',
          remarks: 'Research claims verified',
          document: documents[1],
        },
      ],
      committeeMembers: [
        {
          id: 'cm-1',
          ecmId: 'ecm-2026-001',
          employeeId: 'usr-comm-001',
          committeeRole: 'CHAIRPERSON',
          status: 'CONFIRMED',
          employee: { employeeCode: 'COMM001', user: { name: 'Prof. Debabrata Roy' }, designation: 'External Expert (Professor, Jadavpur Univ)' },
        },
        {
          id: 'cm-2',
          ecmId: 'ecm-2026-001',
          employeeId: 'usr-comm-002',
          committeeRole: 'SUBJECT_EXPERT',
          status: 'CONFIRMED',
          employee: { employeeCode: 'COMM002', user: { name: 'Dr. Indranil Sen' }, designation: 'Subject Expert (Associate Professor, IIT KGP)' },
        },
        {
          id: 'cm-3',
          ecmId: 'ecm-2026-001',
          employeeId: 'usr-comm-003',
          committeeRole: 'HOD',
          status: 'CONFIRMED',
          employee: { employeeCode: 'COMM003', user: { name: 'Dr. Sujit Chatterjee' }, designation: 'Internal Committee Member & HoD' },
        },
      ],
      committeeScores: [
        {
          id: 'cs-1',
          committeeMemberId: 'cm-1',
          memberName: 'Prof. Debabrata Roy',
          committeeRole: 'CHAIRPERSON',
          teachingScore: 78,
          researchScore: 70,
          studentDevelopmentScore: 32,
          institutionalContributionScore: 44,
          totalScore: 224,
          remarks: 'Impressive research portfolio with strong peer-reviewed publications.',
        },
        {
          id: 'cs-2',
          committeeMemberId: 'cm-2',
          memberName: 'Dr. Indranil Sen',
          committeeRole: 'SUBJECT_EXPERT',
          teachingScore: 76,
          researchScore: 68,
          studentDevelopmentScore: 31,
          institutionalContributionScore: 42,
          totalScore: 217,
          remarks: 'Solid student mentorship. Recommended for promotion to Senior Assistant Professor.',
        },
        {
          id: 'cs-3',
          committeeMemberId: 'cm-3',
          memberName: 'Dr. Sujit Chatterjee',
          committeeRole: 'HOD',
          teachingScore: 80,
          researchScore: 69,
          studentDevelopmentScore: 33,
          institutionalContributionScore: 43,
          totalScore: 225,
          remarks: 'Significant institutional and NBA accreditation contributions in the department.',
        },
      ],
      scoreSheet: {
        id: 'ss-1',
        ecmId: 'ecm-2026-001',
        teachingPerformance: 78,
        researchContribution: 69,
        studentDevelopment: 32,
        institutionalContribution: 43,
        totalScore: 222,
        remarks:
          "The committee convened and reviewed Dr. Rahul Sen's academic output for assessment period 2026-27. Candidate exhibits sustained high-quality research and positive student appraisal feedback. Recommends promotion to Senior Assistant Professor.",
        status: 'SUBMITTED',
        submittedAt: '2026-10-04T00:00:00.000Z',
      },
      documents,
    },
  ];

  const matrices = [
    {
      id: 'mat-2026-001',
      matrixCode: 'MAT-2026-001',
      facultyId: 'usr-fac-001',
      ecmId: 'ecm-2026-001',
      appraisalCycleId: 'cycle-2026-27',
      teachingScore: 78,
      researchScore: 69,
      studentDevelopmentScore: 32,
      institutionalContributionScore: 43,
      totalScore: 222,
      performanceCategory: 'Very Good (Band A)',
      previousIncrement: '+9.5% Standard & Merit',
      hrRemarks: 'All 8 UGC PBAS categories and teaching load documents authenticated.',
      deanRemarks: 'Dean endorses committee recommendation. Candidate meets all school benchmarks.',
      deanRecommendation: 'RECOMMENDED',
      status: 'APPROVED',
      createdAt: '2026-10-04T00:00:00.000Z',
      faculty: {
        id: 'usr-fac-001',
        employeeCode: 'FAC001',
        designation: 'Associate Professor (Computer Science)',
        user: { name: 'Dr. Rahul Sen', email: 'rahul.sen@neotiauniversity.edu.in' },
        department: { departmentCode: 'CSE', departmentName: 'Computer Science & Engineering' },
      },
      ecm: ecms[0],
      managementDecision: {
        id: 'md-001',
        evaluationMatrixId: 'mat-2026-001',
        decision: 'APPROVED',
        incrementTier: 'merit_10',
        remarks: 'Approved for Grade A merit appraisal. Excellent student satisfaction and NAAC contribution.',
        decidedById: 'usr-mgmt-001',
        decidedAt: '2026-10-04T00:00:00.000Z',
      },
    },
  ];

  const outboxEvents = [
    {
      id: 'ob-001',
      employeeId: 'usr-fac-001',
      eventType: 'APPRAISAL_COMPLETED',
      status: 'PENDING_EXTERNAL_SYNC',
      retryCount: 0,
      createdAt: '2026-10-04T12:00:00.000Z',
      payload: {
        employeeId: 'usr-fac-001',
        employeeCode: 'FAC001',
        employeeName: 'Dr. Rahul Sen',
        departmentCode: 'CSE',
        appraisalType: 'FACULTY_ECM',
        cycleId: 'cycle-2026-27',
        finalScore: 222,
        finalRating: 'Band A (Very Good)',
        recommendation: 'Promotion to Senior Assistant Professor with 10% Merit Increment',
        incrementTier: 'merit_10',
        matrixCode: 'MAT-2026-001',
        effectiveDate: '2026-11-01',
      },
    },
  ];

  const notifications = [
    {
      id: 'notif-1',
      recipientId: 'usr-fac-001',
      title: 'Faculty ECM Dossier Verified & Evaluated',
      message: 'Your UGC PBAS dossier for 2026-27 has been reviewed by the Evaluation Committee. Total Score: 222/300 (Band A).',
      type: 'APPROVAL',
      relatedModule: 'ECM',
      relatedRecordId: 'ecm-2026-001',
      isRead: false,
      createdAt: '2026-10-04T10:30:00.000Z',
    },
    {
      id: 'notif-2',
      recipientId: 'usr-dean-001',
      title: 'Academic Appraisal Dossier Ready for Review',
      message: 'Evaluation Matrix MAT-2026-001 (Dr. Rahul Sen) is available for Dean oversight and recommendation.',
      type: 'ACTION_REQUIRED',
      relatedModule: 'MATRIX',
      relatedRecordId: 'mat-2026-001',
      isRead: false,
      createdAt: '2026-10-04T09:15:00.000Z',
    },
    {
      id: 'notif-3',
      recipientId: 'usr-mgmt-001',
      title: 'Executive Matrix Ready for Sign-Off',
      message: 'Evaluation Matrix MAT-2026-001 is awaiting final Executive Management endorsement.',
      type: 'ACTION_REQUIRED',
      relatedModule: 'MATRIX',
      relatedRecordId: 'mat-2026-001',
      isRead: false,
      createdAt: '2026-10-04T11:00:00.000Z',
    },
    {
      id: 'notif-4',
      recipientId: 'usr-gd-001',
      title: 'September 2026 Appraisal Forwarded to VP Admin',
      message: 'Your Group-D monthly evaluation (43/50 - Grade A) has been reviewed and routed to VP Administration.',
      type: 'INFO',
      relatedModule: 'GROUP_D',
      relatedRecordId: 'gd-2026-09-001',
      isRead: false,
      createdAt: '2026-10-05T14:20:00.000Z',
    },
  ];

  const auditLogs = [
    {
      id: 'aud-1',
      userId: 'usr-adm-001',
      role: 'ADMIN',
      action: 'DATABASE_INITIALIZATION',
      module: 'SYSTEM',
      recordType: 'System',
      recordId: 'init-001',
      previousState: null,
      newState: 'INITIALIZED',
      metadata: JSON.stringify({ message: 'Standalone Demo State initialized with canonical TNU entities.' }),
      createdAt: '2026-09-01T08:00:00.000Z',
    },
    {
      id: 'aud-2',
      userId: 'usr-fac-001',
      role: 'FACULTY',
      action: 'KRA_SUBMITTED',
      module: 'KRA',
      recordType: 'KRA',
      recordId: 'kra-001',
      previousState: 'DRAFT',
      newState: 'SUBMITTED',
      metadata: JSON.stringify({ kraCode: 'KRA-2026-001' }),
      createdAt: '2026-09-08T10:15:00.000Z',
    },
    {
      id: 'aud-3',
      userId: 'usr-mgmt-001',
      role: 'MANAGEMENT',
      action: 'APPRAISAL_AUTHORIZED',
      module: 'MATRIX',
      recordType: 'EvaluationMatrix',
      recordId: 'mat-2026-001',
      previousState: 'SENT_TO_MANAGEMENT',
      newState: 'APPROVED',
      metadata: JSON.stringify({ incrementTier: 'merit_10', totalScore: 222 }),
      createdAt: '2026-10-04T12:00:00.000Z',
    },
  ];

  const appeals = [
    {
      id: 'app-2026-001',
      appealCode: 'APL-2026-001',
      evaluationMatrixId: 'mat-2026-001',
      facultyId: 'usr-fac-001',
      facultyName: 'Dr. Rahul Sen',
      disputedCategory: 'RESEARCH',
      currentScore: 222,
      claimedScore: 235,
      grounds: 'Second IEEE Transactions paper indexing confirmation received post-committee hearing.',
      evidenceUrl: 'https://tnu.ac.in/dms/pbas/proof-ieee-trans.pdf',
      status: 'UNDER_REVIEW',
      hearingDate: '2026-10-18',
      createdAt: '2026-10-06T10:00:00.000Z',
    },
  ];

  const pips = [
    {
      id: 'pip-2026-001',
      pipCode: 'PIP-2026-001',
      employeeId: 'usr-emp-001',
      employeeName: 'Subhashish Das',
      deficiencies: 'Quarterly procurement filing SLA turnaround optimization.',
      durationDays: 90,
      status: 'ACTIVE',
      startDate: '2026-09-15T00:00:00.000Z',
      checkins: [
        {
          id: 'chk-1',
          weekNumber: 4,
          progressNotes: 'Completed workflow automation orientation and cleared backlog.',
          milestoneStatus: 'ON_TRACK',
          createdAt: '2026-10-12T00:00:00.000Z',
        },
      ],
    },
  ];

  const feedback360: Record<string, any[]> = {
    'usr-fac-001': [
      { id: 'fb-1', evaluatorType: 'STUDENT', pedagogyScore: 92, subjectCommandScore: 95, punctualityScore: 90, collegialityScore: 88, comments: 'Exemplary instructional clarity and laboratory guidance.' },
      { id: 'fb-2', evaluatorType: 'PEER', pedagogyScore: 89, subjectCommandScore: 93, punctualityScore: 91, collegialityScore: 94, comments: 'Strong collaborative spirit across CSE curriculum committees.' },
      { id: 'fb-3', evaluatorType: 'HOD', pedagogyScore: 90, subjectCommandScore: 94, punctualityScore: 92, collegialityScore: 91, comments: 'Dependable accreditation coordinator.' },
    ],
  };

  return {
    departments,
    users,
    cycles,
    policy,
    holidays,
    ratingRules,
    kras,
    quarterlyReviews,
    groupDAppraisals,
    groupDConsolidations,
    documents,
    ecms,
    matrices,
    outboxEvents,
    notifications,
    auditLogs,
    appeals,
    pips,
    feedback360,
  };
}

type DemoState = ReturnType<typeof createInitialState>;

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Fallback to initial state
  }
  const initial = createInitialState();
  saveState(initial);
  return initial;
}

function saveState(state: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota issues
  }
}

function makeDemoToken(user: DemoUserRecord): string {
  const payload = btoa(JSON.stringify({ id: user.id, employeeId: user.employeeId, role: user.role }));
  return `demo-jwt.${payload}.tnu-pms`;
}

function resolveUserFromToken(state: DemoState, authHeader?: string): DemoUserRecord | null {
  const rawToken = authHeader?.replace(/^Bearer\s+/i, '') || localStorage.getItem('tnu_pms_token');
  if (!rawToken) return null;
  try {
    const parts = rawToken.split('.');
    if (parts.length >= 2) {
      const parsed = JSON.parse(atob(parts[1]));
      return state.users.find((u) => u.id === parsed.id || u.employeeId === parsed.employeeId) || null;
    }
  } catch {
    // Ignore malformed token
  }
  return null;
}

function buildPbasDossier(state: DemoState, ecmId: string) {
  const ecm = state.ecms.find((e) => e.id === ecmId) || state.ecms[0];
  const fac = state.users.find((u) => u.id === ecm.facultyId) || state.users.find((u) => u.employeeId === 'FAC001')!;
  const totalVerified = ecm.scoreSheet?.totalScore ?? 222;
  return {
    reportMetadata: {
      reportId: `PBAS-2026-${fac.employeeCode}`,
      generatedAt: new Date().toISOString(),
      gazetteReference: 'UGC Regulations on Minimum Qualifications (2018 Gazette)',
      academicYear: '2026–27',
      institutionName: 'The Neotia University (TNU)',
      cryptographicSeal: 'sha256:9f84c2a1e7d0b3f65c4a8d2e1b09f3a6c7e8d9f0a1b2c3d4e5f6a7b8c9d0e1f2',
      verificationToken: `TNU-SEAL-${ecm.ecmCode}`,
    },
    partA_AcademicProfile: {
      employeeId: fac.id,
      employeeCode: fac.employeeCode,
      facultyName: fac.name,
      email: fac.email,
      designation: fac.designation,
      departmentName: fac.departmentName,
      departmentCode: fac.departmentCode,
      schoolName: 'School of Engineering & Technology',
      schoolCode: 'SET',
      dateOfJoining: fac.dateOfJoining,
      highestQualification: 'Ph.D. (Computer Science & Engineering)',
      currentCasStage: 'Stage 2 (Senior Assistant Professor)',
      targetCasStage: 'Stage 3 (Associate Professor)',
      yearsInCurrentStage: 5,
      statutoryServiceStatus: 'Probation Confirmed • CAS Eligible',
    },
    partB_CategoryApiScores: {
      categoryI_Teaching: {
        categoryName: 'Category I: Teaching, Learning & Evaluation',
        maxPermissibleScore: 100,
        claimedScore: 82,
        verifiedScore: ecm.scoreSheet?.teachingPerformance ?? 78,
        cappedScore: ecm.scoreSheet?.teachingPerformance ?? 78,
        minimumThreshold: 60,
        thresholdMet: true,
        subActivities: [
          { activity: 'Direct Lecture / Lab Instruction (CS401)', claimed: 50, verified: 48, remarks: 'Verified via ERP timetable' },
          { activity: 'Student Feedback & Curriculum Innovation', claimed: 32, verified: 30, remarks: '4.78 / 5.0 feedback rating' },
        ],
      },
      categoryII_CoCurricular: {
        categoryName: 'Category II: Co-Curricular, Extension & Institutional Activities',
        maxPermissibleScore: 100,
        claimedScore: 78,
        verifiedScore: (ecm.scoreSheet?.studentDevelopment ?? 32) + (ecm.scoreSheet?.institutionalContribution ?? 43),
        cappedScore: (ecm.scoreSheet?.studentDevelopment ?? 32) + (ecm.scoreSheet?.institutionalContribution ?? 43),
        minimumThreshold: 40,
        thresholdMet: true,
        subActivities: [
          { activity: 'Student Mentorship & Capstone Guidance', claimed: 34, verified: 32, remarks: '4 teams mentored' },
          { activity: 'NBA & NAAC Criterion 6 Documentation', claimed: 44, verified: 43, remarks: 'IQAC audited' },
        ],
      },
      categoryIII_Research: {
        categoryName: 'Category III: Research & Academic Contributions',
        maxPermissibleScore: 'Uncapped (100 Rubric Weight)',
        claimedScore: 78,
        verifiedScore: ecm.scoreSheet?.researchContribution ?? 69,
        subActivities: [
          { activity: 'Peer-Reviewed Q1/Q2 Journals (IEEE Trans)', claimed: 78, verified: 69, count: 2, remarks: 'DOI verified in Scopus' },
        ],
      },
      consolidatedSummary: {
        rawTotalClaimed: 238,
        rawTotalVerified: totalVerified,
        officialPbasApiScore: totalVerified,
        maxPossibleScore: 300,
        achievementPercentage: Math.round((totalVerified / 300) * 100),
        performanceGrade: 'Very Good (Band A)',
        casPromotionEligibility: {
          isEligible: true,
          currentStage: 'Stage 2',
          eligibleForStage: 'Stage 3',
          reason: 'Satisfies 5-year service requirement and exceeds 220/300 API threshold.',
        },
      },
    },
    partC_EvidenceAppendix: state.documents.map((d) => ({
      documentCode: d.documentCode,
      title: d.originalName,
      category: d.category,
      originalName: d.originalName,
      mimeType: d.mimeType,
      fileSizeBytes: d.fileSize,
      fileSizeFormatted: `${Math.round(d.fileSize / 1024)} KB`,
      verificationStatus: d.verificationStatus,
      verifiedBy: d.verifiedByName || 'HoD / HR',
      verifiedAt: d.verifiedAt,
      sha256Checksum: d.sha256Checksum,
    })),
    partD_GovernanceLedger: [
      { stage: 'SELF_APPRAISAL', actorRole: 'FACULTY', actorName: fac.name, timestamp: '2026-09-08T10:00:00.000Z', remarks: 'Submitted 8-part PBAS dossier' },
      { stage: 'EVIDENCE_AUDIT', actorRole: 'HOD', actorName: 'Dr. Sujit Chatterjee', timestamp: '2026-09-12T14:00:00.000Z', remarks: 'Teaching & feedback records verified' },
      { stage: 'COMMITTEE_SCORING', actorRole: 'ECM_COMMITTEE', actorName: 'Prof. Debabrata Roy', timestamp: '2026-10-04T13:00:00.000Z', remarks: 'Panel score ratified at 222/300' },
      { stage: 'MANAGEMENT_DECISION', actorRole: 'MANAGEMENT', actorName: 'Dr. P. K. Ghosh', timestamp: '2026-10-04T16:00:00.000Z', remarks: 'Merit Increment +10% authorized' },
    ],
    partE_CommitteeRecommendation: {
      consensusScore: totalVerified,
      band: 'Very Good (Band A)',
      recommendation: ecm.scoreSheet?.remarks || 'Recommended for promotion and merit increment.',
    },
  };
}

export function shouldUseDemoAdapter(): boolean {
  if (import.meta.env.VITE_STANDALONE_DEMO === 'true') return true;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) return true;
  return false;
}

export async function handleDemoRequest(config: AxiosRequestConfig): Promise<any> {
  const state = loadState();
  const method = (config.method || 'GET').toUpperCase();
  const rawUrl = (config.url || '').replace(/^\/api/, '');
  const [pathOnly, queryString] = rawUrl.split('?');
  const path = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  const params = { ...(config.params || {}) };
  if (queryString) {
    new URLSearchParams(queryString).forEach((v, k) => {
      params[k] = v;
    });
  }

  let body: any = config.data;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      // keep raw
    }
  }

  const currentUser = resolveUserFromToken(state, (config.headers as any)?.Authorization);

  const ok = (data: any, message = 'OK') => ({ success: true, message, data });
  const fail = (message: string, status = 400) => {
    const err: any = new Error(message);
    err.response = { status, data: { success: false, error: message } };
    throw err;
  };

  // --- 1. AUTH ---
  if (method === 'POST' && path === '/auth/login') {
    const cleanId = String(body?.identifier || '').trim().toLowerCase();
    const pass = String(body?.password || '');
    const user = state.users.find(
      (u) => u.employeeId.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
    );
    if (!user) fail('Invalid credentials. Please verify your Employee ID / Email.', 401);
    if (pass !== user!.demoPassword) fail('Invalid password.', 401);
    const token = makeDemoToken(user!);
    return ok({ token, user }, 'Login successful');
  }

  if (method === 'GET' && path === '/auth/me') {
    if (!currentUser) fail('Authentication required', 401);
    return ok(currentUser);
  }

  if (method === 'POST' && path === '/auth/logout') {
    return ok(null, 'Logged out successfully');
  }

  if (method === 'GET' && path === '/auth/demo-accounts') {
    return ok(
      state.users.map((u) => ({
        id: u.id,
        employeeId: u.employeeId,
        name: u.name,
        email: u.email,
        role: u.role,
        designation: u.designation,
        demoPassword: u.demoPassword,
      }))
    );
  }

  // --- 2. DEPARTMENTS & EMPLOYEES ---
  if (method === 'GET' && path === '/departments') {
    return ok(state.departments);
  }

  if (method === 'GET' && path === '/employees') {
    const list = state.users.map((u) => ({
      ...u,
      department: state.departments.find((d) => d.id === u.departmentId),
      user: { name: u.name, email: u.email, role: u.role },
    }));
    return ok(list);
  }

  const empHistMatch = path.match(/^\/employees\/([^/]+)\/performance-history$/);
  if (method === 'GET' && empHistMatch) {
    const emp = state.users.find((u) => u.id === empHistMatch[1] || u.employeeId === empHistMatch[1]) || state.users[0];
    return ok({
      employee: emp,
      kras: state.kras.filter((k) => k.employeeId === emp.id),
      quarterlyReviews: state.quarterlyReviews.filter((q) => q.employeeId === emp.id),
      groupDAppraisals: state.groupDAppraisals.filter((g) => g.employeeId === emp.id),
      facultyECMs: state.ecms.filter((e) => e.facultyId === emp.id),
      evaluationMatrices: state.matrices.filter((m) => m.facultyId === emp.id),
      historicalRatings: [
        { academicYear: '2024–25', score: 210, percentage: 70, band: 'Good (Band B)', increment: '+8%' },
        { academicYear: '2025–26', score: 218, percentage: 73, band: 'Good (Band B)', increment: '+9.5%' },
        { academicYear: '2026–27', score: 222, percentage: 74, band: 'Very Good (Band A)', increment: '+10%' },
      ],
    });
  }

  const empIdMatch = path.match(/^\/employees\/([^/]+)$/);
  if (method === 'GET' && empIdMatch) {
    const emp = state.users.find((u) => u.id === empIdMatch[1] || u.employeeId === empIdMatch[1]);
    if (!emp) fail('Employee not found', 404);
    return ok(emp);
  }

  // --- 3. KRA & QUARTERLY REVIEWS ---
  if (method === 'GET' && (path === '/kras' || path === '/kras/my')) {
    let list = state.kras;
    if (path === '/kras/my' && currentUser) {
      const own = state.kras.filter((k) => k.employeeId === currentUser.id);
      list = own.length > 0 ? own : state.kras;
    }
    if (params.employeeId) list = list.filter((k) => k.employeeId === params.employeeId);
    if (params.status) list = list.filter((k) => k.status === params.status);
    return ok(list);
  }

  if (method === 'POST' && path === '/kras') {
    const owner = currentUser || state.users[8];
    const created = {
      id: `kra-${Date.now()}`,
      kraCode: `KRA-2026-00${state.kras.length + 1}`,
      employeeId: owner.id,
      employeeCode: owner.employeeCode,
      employeeName: owner.name,
      appraisalCycleId: 'cycle-2026-27',
      domain: body?.domain || 'Teaching, Learning & Evaluation',
      title: body?.title || 'New Academic Goal',
      description: body?.description || '',
      kpi: body?.kpi || '',
      target: body?.target || '',
      weightage: Number(body?.weightage || 20),
      evidenceRequired: body?.evidenceRequired ?? true,
      status: 'DRAFT',
      managerRating: null,
      managerComments: null,
      createdAt: new Date().toISOString(),
    };
    state.kras.push(created);
    saveState(state);
    return ok(created, 'KRA created');
  }

  if (method === 'POST' && path === '/kras/validate-weightage') {
    const ownerId = currentUser?.id || 'usr-fac-001';
    const mine = state.kras.filter((k) => k.employeeId === ownerId);
    const total = (mine.length ? mine : state.kras).reduce((s, k) => s + Number(k.weightage || 0), 0);
    return ok({ valid: total === 100, totalWeightage: total });
  }

  const kraActionMatch = path.match(/^\/kras\/([^/]+)\/(submit|approve|hr-verify|dean-endorse|request-revision|return|unlock)$/);
  if (method === 'POST' && kraActionMatch) {
    const [, kraId, action] = kraActionMatch;
    const kra = state.kras.find((k) => k.id === kraId);
    if (!kra) fail('KRA not found', 404);
    if (action === 'submit') kra!.status = 'MANAGER_REVIEW';
    else if (action === 'approve') {
      kra!.status = 'HR_VERIFICATION';
      if (body?.managerRating) kra!.managerRating = body.managerRating;
      if (body?.managerComments) kra!.managerComments = body.managerComments;
    } else if (action === 'hr-verify') {
      kra!.status = body?.action === 'RETURN' ? 'RETURNED' : 'APPROVED';
    } else if (action === 'dean-endorse') {
      kra!.status = body?.action === 'RETURN' ? 'RETURNED' : 'APPROVED';
    } else if (action === 'return' || action === 'request-revision') {
      kra!.status = 'RETURNED';
      kra!.managerComments = body?.comments || body?.reason || 'Returned for revision';
    } else if (action === 'unlock') {
      kra!.status = body?.action === 'REJECT' ? 'APPROVED' : 'DRAFT';
    }
    saveState(state);
    return ok(kra, 'KRA status updated');
  }

  const kraDetailMatch = path.match(/^\/kras\/([^/]+)$/);
  if (kraDetailMatch) {
    const kra = state.kras.find((k) => k.id === kraDetailMatch[1]);
    if (method === 'GET') return kra ? ok(kra) : fail('KRA not found', 404);
    if (method === 'PUT' && kra) {
      Object.assign(kra, body);
      saveState(state);
      return ok(kra, 'KRA updated');
    }
  }

  if (method === 'GET' && path === '/quarterly-reviews/deadlines') {
    return ok({
      activeCycle: state.cycles[0],
      windows: [
        { quarter: 'Q1', periodStart: '2026-07-01', periodEnd: '2026-09-30', reviewOpens: '2026-09-25', reviewDueDate: '2026-10-15', daysRemaining: 12, isOverdue: false },
        { quarter: 'Q2', periodStart: '2026-10-01', periodEnd: '2026-12-31', reviewOpens: '2026-12-20', reviewDueDate: '2027-01-15', daysRemaining: 45, isOverdue: false },
        { quarter: 'Q3', periodStart: '2027-01-01', periodEnd: '2027-03-31', reviewOpens: '2027-03-20', reviewDueDate: '2027-04-15', daysRemaining: 135, isOverdue: false },
        { quarter: 'Q4', periodStart: '2027-04-01', periodEnd: '2027-06-30', reviewOpens: '2027-06-20', reviewDueDate: '2027-07-15', daysRemaining: 225, isOverdue: false },
      ],
    });
  }

  if (method === 'GET' && path === '/quarterly-reviews') {
    let list = state.quarterlyReviews;
    if (params.quarter) list = list.filter((r) => r.quarter === params.quarter);
    return ok(list);
  }

  if (method === 'POST' && path === '/quarterly-reviews/initiate') {
    const existing = state.quarterlyReviews.find((r) => r.quarter === body?.quarter);
    if (existing) return ok(existing);
    const created = {
      id: `qr-2026-${body?.quarter}-${Date.now()}`,
      reviewCode: `QR-2026-${body?.quarter}-00${state.quarterlyReviews.length + 1}`,
      employeeId: currentUser?.id || 'usr-fac-001',
      appraisalCycleId: 'cycle-2026-27',
      quarter: body?.quarter || 'Q1',
      status: 'DRAFT',
      overallEmployeeRating: 4.5,
      overallManagerRating: null as any,
      employeeComments: '',
      managerComments: '',
      submittedAt: new Date().toISOString(),
      reviewedAt: '',
      items: state.kras.slice(0, 3).map((k, idx) => ({
        id: `qri-${Date.now()}-${idx}`,
        kraId: k.id,
        kraTitle: k.title,
        target: k.target,
        actualAchievement: '',
        achievementPercentage: 85,
        employeeRating: 4.5,
        managerRating: 0,
        employeeComments: '',
        managerComments: '',
      })),
    };
    state.quarterlyReviews.push(created);
    saveState(state);
    return ok(created);
  }

  const qrActionMatch = path.match(/^\/quarterly-reviews\/([^/]+)\/(submit|evaluate|dean-review)$/);
  if (method === 'POST' && qrActionMatch) {
    const [, qrId, action] = qrActionMatch;
    const qr = state.quarterlyReviews.find((r) => r.id === qrId);
    if (!qr) fail('Quarterly review not found', 404);
    if (action === 'submit') {
      qr!.status = 'SUBMITTED';
      if (body?.employeeComments) qr!.employeeComments = body.employeeComments;
      if (body?.overallEmployeeRating) qr!.overallEmployeeRating = body.overallEmployeeRating;
    } else if (action === 'evaluate') {
      qr!.status = body?.action === 'RETURN' ? 'RETURNED' : 'APPROVED';
      qr!.managerComments = body?.managerComments || body?.remarks || body?.comments || qr!.managerComments;
      if (body?.overallManagerRating) qr!.overallManagerRating = body.overallManagerRating;
    } else if (action === 'dean-review') {
      qr!.status = body?.action === 'RETURN' ? 'RETURNED' : 'APPROVED';
    }
    saveState(state);
    return ok(qr);
  }

  // --- 4. GROUP-D APPRAISALS ---
  if (method === 'GET' && path === '/group-d/consolidation') {
    return ok(state.groupDConsolidations);
  }

  if (method === 'POST' && path === '/group-d/consolidation/calculate') {
    return ok(state.groupDConsolidations, 'Consolidation calculated');
  }

  const gdConsDecMatch = path.match(/^\/group-d\/consolidation\/([^/]+)\/decision$/);
  if (method === 'POST' && gdConsDecMatch) {
    const item = state.groupDConsolidations.find((c) => c.id === gdConsDecMatch[1]) || state.groupDConsolidations[0];
    item.status = body?.status || 'APPROVED';
    if (body?.hrRemarks) item.hrRemarks = body.hrRemarks;
    saveState(state);
    return ok(item);
  }

  if (method === 'GET' && path === '/group-d') {
    return ok(state.groupDAppraisals);
  }

  const gdIdMatch = path.match(/^\/group-d\/([^/]+)$/);
  if (method === 'GET' && gdIdMatch) {
    const item = state.groupDAppraisals.find((g) => g.id === gdIdMatch[1]);
    return item ? ok(item) : fail('Group-D appraisal not found', 404);
  }

  const gdActionMatch = path.match(/^\/group-d\/([^/]+)\/(evaluate|transition)$/);
  if (method === 'POST' && gdActionMatch) {
    const [, gdId, action] = gdActionMatch;
    const item = state.groupDAppraisals.find((g) => g.id === gdId);
    if (!item) fail('Group-D appraisal not found', 404);
    if (action === 'evaluate') {
      if (Array.isArray(body?.criteria)) {
        item!.criteria = body.criteria;
        const total = body.criteria.reduce((s: number, c: any) => s + Number(c.rating || 0), 0);
        item!.totalScore = total;
        item!.percentage = Math.round((total / 50) * 100);
      }
      if (body?.reviewerRemarks) item!.reviewerRemarks = body.reviewerRemarks;
      item!.status = 'HOD_REVIEW';
    } else if (action === 'transition') {
      const act = String(body?.action || '').toUpperCase();
      if (act.includes('RETURN')) item!.status = 'RETURNED';
      else if (item!.status === 'SUBMITTED') item!.status = 'HOD_REVIEW';
      else if (item!.status === 'HOD_REVIEW') item!.status = 'VP_APPROVAL';
      else if (item!.status === 'VP_APPROVAL') item!.status = 'HR_VERIFICATION';
      else item!.status = 'COMPLETED';
    }
    saveState(state);
    return ok(item);
  }

  if (method === 'GET' && path === '/deadline/group-d-status') {
    return ok({
      month: params.month || 'September',
      year: Number(params.year || 2026),
      dueDate: '2026-10-07',
      graceEndDate: '2026-10-10',
      currentPhase: 'OPEN',
      isGraceActive: false,
      isLocked: false,
      totalStaff: 1,
      submittedCount: 1,
    });
  }

  // --- 5. FACULTY ECM ---
  if (method === 'GET' && path === '/ecm') {
    return ok(state.ecms);
  }

  const ecmSaMatch = path.match(/^\/ecm\/([^/]+)\/self-appraisal(\/entries)?$/);
  if (ecmSaMatch) {
    const ecm = state.ecms.find((e) => e.id === ecmSaMatch[1]) || state.ecms[0];
    if (method === 'GET') return ok(ecm.selfAppraisal);
    if (method === 'POST') {
      if (ecmSaMatch[2]) {
        ecm.selfAppraisal.entries.push({ id: `sae-${Date.now()}`, ...body });
      } else {
        if (Array.isArray(body?.entries)) ecm.selfAppraisal.entries = body.entries;
        if (body?.submitImmediately) ecm.status = 'SELF_APPRAISAL_SUBMITTED';
      }
      saveState(state);
      return ok(ecm.selfAppraisal);
    }
  }

  const ecmVerMatch = path.match(/^\/ecm\/([^/]+)\/verifications$/);
  if (method === 'GET' && ecmVerMatch) {
    const ecm = state.ecms.find((e) => e.id === ecmVerMatch[1]) || state.ecms[0];
    return ok(ecm.verifications || []);
  }

  const ecmMemScoresMatch = path.match(/^\/ecm\/([^/]+)\/member-scores$/);
  if (method === 'GET' && ecmMemScoresMatch) {
    const ecm = state.ecms.find((e) => e.id === ecmMemScoresMatch[1]) || state.ecms[0];
    return ok(ecm.committeeScores || []);
  }

  const ecmActionMatch = path.match(/^\/ecm\/([^/]+)\/(assign-verifier|schedule|notify-faculty|convene|member-score|ratify|hr-review|return|scores)$/);
  if (method === 'POST' && ecmActionMatch) {
    const [, ecmId, action] = ecmActionMatch;
    const ecm = state.ecms.find((e) => e.id === ecmId) || state.ecms[0];
    if (action === 'schedule') {
      ecm.scheduledDate = body?.scheduledDate || ecm.scheduledDate;
      ecm.venue = body?.venue || ecm.venue;
      ecm.status = 'SCHEDULED';
    } else if (action === 'notify-faculty') ecm.status = 'FACULTY_NOTIFIED';
    else if (action === 'convene') ecm.status = 'IN_PROGRESS';
    else if (action === 'member-score' || action === 'scores') {
      const total =
        Number(body?.teachingPerformance || 0) +
        Number(body?.researchContribution || 0) +
        Number(body?.studentDevelopment || 0) +
        Number(body?.institutionalContribution || 0);
      ecm.scoreSheet = {
        ...ecm.scoreSheet,
        ...body,
        totalScore: total,
        status: 'SUBMITTED',
      };
      ecm.status = 'SCORE_SUBMITTED';
    } else if (action === 'ratify') ecm.status = 'HR_REVIEW';
    else if (action === 'hr-review') ecm.status = 'MATRIX_READY';
    else if (action === 'return') ecm.status = 'VERIFICATION_PENDING';
    saveState(state);
    return ok(ecm);
  }

  const ecmDetailMatch = path.match(/^\/ecm\/([^/]+)$/);
  if (method === 'GET' && ecmDetailMatch) {
    const ecm = state.ecms.find((e) => e.id === ecmDetailMatch[1]);
    return ecm ? ok(ecm) : fail('ECM docket not found', 404);
  }

  // --- 6. EVALUATION MATRIX & SANCTION LETTER ---
  if (method === 'GET' && path === '/evaluation-matrix') {
    return ok(state.matrices);
  }

  const matLetterMatch = path.match(/^\/evaluation-matrix\/([^/]+)\/sanction-letter$/);
  if (method === 'GET' && matLetterMatch) {
    const mat = state.matrices.find((m) => m.id === matLetterMatch[1]) || state.matrices[0];
    return ok({
      letterReference: `TNU/HR/ESTB/2026/${mat.matrixCode}`,
      issueDate: '2026-10-05',
      institutionName: 'The Neotia University',
      facultyName: mat.faculty.user.name,
      employeeCode: mat.faculty.employeeCode,
      department: mat.faculty.department.departmentName,
      designation: mat.faculty.designation,
      finalScore: `${mat.totalScore} / 300`,
      performanceBand: mat.performanceCategory,
      incrementTier: mat.managementDecision?.incrementTier || 'merit_10',
      incrementPercentage: '10%',
      effectiveDate: '2026-11-01',
      authorizedBy: 'Dr. P. K. Ghosh (Vice Chancellor)',
      digitalSeal: 'sha256:4b8e1c9d0a7f6e5d4c3b2a1908f7e6d5c4b3a29108f7e6d5c4b3a29108f7e6d5',
    });
  }

  const matActionMatch = path.match(/^\/evaluation-matrix\/([^/]+)\/(decision|return|clarify|dean-review)$/);
  if (method === 'POST' && matActionMatch) {
    const [, matId, action] = matActionMatch;
    const mat = state.matrices.find((m) => m.id === matId) || state.matrices[0];
    if (action === 'decision') {
      mat.status = body?.decision === 'RETURNED' ? 'RETURNED' : 'APPROVED';
      mat.managementDecision = {
        id: `md-${Date.now()}`,
        evaluationMatrixId: mat.id,
        decision: body?.decision || 'APPROVED',
        incrementTier: body?.incrementTier || 'merit_10',
        remarks: body?.remarks || '',
        decidedById: currentUser?.id || 'usr-mgmt-001',
        decidedAt: new Date().toISOString(),
      };
    } else if (action === 'return') {
      mat.status = 'RETURNED';
      mat.hrRemarks = body?.remarks || mat.hrRemarks;
    } else if (action === 'clarify') {
      mat.deanRemarks = body?.clarification || mat.deanRemarks;
      mat.status = 'MANAGEMENT_REVIEW';
    } else if (action === 'dean-review') {
      mat.deanRecommendation = body?.recommendation || 'RECOMMENDED';
      mat.deanRemarks = body?.remarks || mat.deanRemarks;
      mat.status = 'DEAN_RECOMMENDED';
    }
    saveState(state);
    return ok(mat);
  }

  if (method === 'POST' && path === '/evaluation-matrix/batch-decision') {
    const ids: string[] = body?.matrixIds || [];
    state.matrices.forEach((m) => {
      if (ids.includes(m.id)) {
        m.status = 'APPROVED';
      }
    });
    saveState(state);
    return ok({ processedCount: ids.length });
  }

  const matDetailMatch = path.match(/^\/evaluation-matrix\/([^/]+)$/);
  if (method === 'GET' && matDetailMatch) {
    const mat = state.matrices.find((m) => m.id === matDetailMatch[1]);
    return mat ? ok(mat) : fail('Matrix not found', 404);
  }

  // --- 7. APPROVALS & EXCEPTIONS ---
  if (method === 'GET' && path === '/approvals/my') {
    const role = currentUser?.role || 'FACULTY';
    const items: any[] = [];
    if (['REPORTING_AUTHORITY', 'HOD', 'HR', 'ADMIN'].includes(role)) {
      state.kras
        .filter((k) => k.status !== 'APPROVED')
        .forEach((k) =>
          items.push({
            id: k.id,
            type: 'KRA',
            title: k.title,
            subtitle: `${k.kraCode} • Weightage ${k.weightage}%`,
            employeeName: k.employeeName,
            employeeCode: k.employeeCode,
            status: k.status,
            submittedAt: k.createdAt,
          })
        );
    }
    if (['HOD', 'VP_ADMIN', 'HR', 'REPORTING_AUTHORITY', 'ADMIN'].includes(role)) {
      state.groupDAppraisals.forEach((g) =>
        items.push({
          id: g.id,
          type: 'GROUP_D',
          title: `Group-D Monthly Review (${g.month} ${g.year})`,
          subtitle: `${g.appraisalCode} • Score ${g.totalScore}/50`,
          employeeName: g.employeeName,
          employeeCode: g.employeeCode,
          status: g.status,
          submittedAt: g.submittedAt,
        })
      );
    }
    if (['FACULTY', 'HOD', 'HR', 'ECM_COORDINATOR', 'ECM_COMMITTEE', 'ADMIN'].includes(role)) {
      state.ecms.forEach((e) =>
        items.push({
          id: e.id,
          type: 'ECM',
          title: `Faculty ECM Defense Dossier (${e.ecmCode})`,
          subtitle: `${e.scheduledDate} • ${e.venue}`,
          employeeName: e.facultyName,
          employeeCode: e.facultyCode,
          status: e.status,
          submittedAt: e.submittedAt,
        })
      );
    }
    if (['DEAN', 'HR', 'MANAGEMENT', 'ADMIN'].includes(role)) {
      state.matrices.forEach((m) =>
        items.push({
          id: m.id,
          type: 'MATRIX',
          title: `Evaluation Matrix (${m.matrixCode})`,
          subtitle: `${m.totalScore}/300 • ${m.performanceCategory}`,
          employeeName: m.faculty.user.name,
          employeeCode: m.faculty.employeeCode,
          status: m.status,
          submittedAt: m.createdAt,
        })
      );
    }
    return ok(items);
  }

  if (method === 'GET' && path === '/exceptions') {
    return ok({
      summary: { totalExceptions: 1, overdueCount: 0, pendingCorrectionCount: 1 },
      items: [
        {
          id: 'exc-1',
          severity: 'MEDIUM',
          module: 'KRA',
          title: 'KRA-2026-004 Awaiting HR Statutory Verification',
          description: 'Dr. Rahul Sen mentorship KRA (20% weightage) is pending HR compliance sign-off.',
          link: '/kras/kra-004',
          createdAt: '2026-10-03T10:00:00.000Z',
        },
      ],
    });
  }

  // --- 8. REPORTS, ANALYTICS, PBAS & DEADLINES ---
  if (method === 'GET' && path === '/reports/dashboard') {
    return ok({
      activeAppraisalCycles: 1,
      pendingApprovals: 3,
      ecmMeetingsThisMonth: state.ecms.length,
      completedEvaluations: state.matrices.length,
      performanceTrend: [
        { quarter: 'Q1', self: 78, manager: 76, projected: 80 },
        { quarter: 'Q2', self: 82, manager: 80, projected: 82 },
        { quarter: 'Q3', self: 84, manager: 82, projected: 85 },
        { quarter: 'Q4', self: 86, manager: 84, projected: 88 },
      ],
      departmentBenchmark: [
        { dept: 'Computer Science & Engineering (CSE)', score: 86, staffCount: 7 },
        { dept: 'Electronics & Communication Engineering (ECE)', score: 82, staffCount: 2 },
        { dept: 'Central University Administration (Administration)', score: 84, staffCount: 5 },
        { dept: 'Campus Estate & Engineering Maintenance (Maintenance)', score: 86, staffCount: 2 },
      ],
      appraisalCompletion: {
        totalDossiers: 15,
        completedCount: 11,
        completedPercentage: 73,
        underReviewCount: 3,
        underReviewPercentage: 20,
        draftCount: 1,
        draftPercentage: 7,
      },
      ratingDistribution: [
        { label: 'Exceptional (Score > 90)', percentage: 20 },
        { label: 'Very Good (Score 80–90)', percentage: 53 },
        { label: 'Good (Score 70–79)', percentage: 27 },
        { label: 'Needs Improvement (< 70)', percentage: 0 },
      ],
    });
  }

  if (method === 'GET' && path === '/analytics/naac-criterion-6') {
    return ok({
      academicYear: '2026-27',
      institutionalComplianceRate: 96.4,
      metrics: {
        totalEvaluatedPersonnel: 15,
        facultyDossiersCompleted: 1,
        supportStaffMonthlyCyclesLogged: 1,
        averagePBASCompositeScore: 222,
        averageTeachingScore: 78,
        averageResearchScore: 69,
        averageStudentDevScore: 32,
        averageInstitutionalScore: 43,
      },
      naacCriterion6: {
        criterionCode: '6.3.5',
        title: 'Institution has a Performance Based Appraisal System (PBAS) for teaching and non-teaching staff',
        pbasComplianceScore: 'Grade A++ (4.0)',
        status: 'Audit Ready / Statutory Compliant',
        incrementOutlay: {
          meritFacultyCount: 1,
          standardFacultyCount: 0,
          specialResearchCount: 0,
          deferredReviewCount: 0,
          projectedBudgetIncrementPercentage: 8.7,
        },
      },
      holidaysTracked: state.holidays.length,
    });
  }

  if (method === 'GET' && path === '/analytics/cas-eligibility') {
    return ok([
      {
        facultyId: 'usr-fac-001',
        facultyCode: 'FAC001',
        facultyName: 'Dr. Rahul Sen',
        department: 'Computer Science & Engineering',
        designation: 'Associate Professor (Computer Science)',
        yearsOfService: 5,
        currentScore: 222,
        currentBand: 'Very Good (Band A)',
        targetStage: 'Stage 3 (Professor / Senior Scale)',
        requiredScore: 200,
        minimumYearsRequired: 4,
        isEligible: true,
        statusText: 'ELIGIBLE FOR CAS PROMOTION',
        deficiencies: [],
      },
    ]);
  }

  if (method === 'GET' && path === '/reports/export') {
    if (params.format === 'csv') {
      return 'EmployeeCode,Name,Department,Role,Score,Band,Status\nFAC001,Dr. Rahul Sen,CSE,FACULTY,222/300,Very Good (Band A),APPROVED\nGD001,Ramesh Das,Maintenance,EMPLOYEE,43/50,Grade A (Very Good),VP_APPROVAL\n';
    }
    return ok({ generatedAt: new Date().toISOString(), records: state.matrices });
  }

  if (method === 'GET' && (path === '/reports/deadlines' || path === '/workflow/deadlines')) {
    return ok([
      { id: 'dl-1', title: 'Group-D Monthly Review Submission (Day 7 Cutoff)', module: 'GROUP_D', dueDate: '2026-10-07T00:00:00.000Z', status: 'OPEN', link: '/group-d' },
      { id: 'dl-2', title: 'Q3 KRA Quarterly Self-Evaluation Window', module: 'KRA', dueDate: '2026-10-15T00:00:00.000Z', status: 'UPCOMING', link: '/kras' },
      { id: 'dl-3', title: 'Faculty PBAS Self-Appraisal (7 Working Days)', module: 'ECM', dueDate: '2026-10-12T00:00:00.000Z', status: 'OPEN', link: '/faculty-ecm' },
      { id: 'dl-4', title: 'Executive Matrix Sign-Off & Payroll Sync Cutoff', module: 'MATRIX', dueDate: '2026-10-25T00:00:00.000Z', status: 'UPCOMING', link: '/evaluation-matrix' },
    ]);
  }

  const pbasHistMatch = path.match(/^\/pbas\/history\/([^/]+)$/);
  if (method === 'GET' && pbasHistMatch) {
    return ok({
      facultyId: pbasHistMatch[1],
      trajectory: [
        { academicYear: '2024–25', totalScore: 205, band: 'Good (Band B)' },
        { academicYear: '2025–26', totalScore: 214, band: 'Good (Band B)' },
        { academicYear: '2026–27', totalScore: 222, band: 'Very Good (Band A)' },
      ],
    });
  }

  const pbasMatch = path.match(/^\/pbas\/(?:reports\/)?([^/]+)$/);
  if (method === 'GET' && pbasMatch) {
    return ok(buildPbasDossier(state, pbasMatch[1]));
  }

  // --- 9. NOTIFICATIONS, AUDIT, CYCLES, POLICIES, OUTBOX, WORKFLOW HISTORY ---
  if (method === 'GET' && path === '/notifications') {
    const mine = currentUser
      ? state.notifications.filter((n) => n.recipientId === currentUser.id || currentUser.role === 'ADMIN')
      : state.notifications;
    return ok(mine.length > 0 ? mine : state.notifications);
  }

  const notifReadMatch = path.match(/^\/notifications\/([^/]+)\/read$/);
  if (method === 'PUT' && notifReadMatch) {
    const n = state.notifications.find((x) => x.id === notifReadMatch[1]);
    if (n) n.isRead = true;
    saveState(state);
    return ok(n);
  }

  if (method === 'GET' && path === '/audit-logs') {
    return ok(state.auditLogs);
  }

  if (method === 'GET' && path === '/audit-logs/verify-integrity') {
    return ok({ valid: true, totalRecordsVerified: state.auditLogs.length + 45, hashAlgorithm: 'SHA-256' });
  }

  if (method === 'GET' && (path === '/cycles' || path === '/cycles/active')) {
    return ok(path === '/cycles/active' ? state.cycles[0] : state.cycles);
  }

  if (method === 'GET' && path === '/policies/current') return ok(state.policy);
  if (method === 'GET' && path === '/holidays') return ok(state.holidays);
  if (method === 'GET' && path === '/rating-rules') return ok(state.ratingRules);
  if (method === 'POST' && path === '/rating-rules/evaluate') {
    const score = Number(body?.score || 222);
    const rule = state.ratingRules.find((r) => score >= r.minimumScore && score <= r.maximumScore) || state.ratingRules[1];
    return ok(rule);
  }

  if (method === 'POST' && path === '/deadline/calculate-working-days') {
    return ok({
      startDate: body?.startDate || '2026-09-01',
      workingDays: body?.workingDays || 7,
      calculatedDueDate: '2026-09-10T17:00:00.000Z',
      skippedWeekends: 2,
      skippedHolidays: 0,
    });
  }

  if (method === 'GET' && path === '/documents') return ok(state.documents);
  if (method === 'POST' && path === '/documents/upload') {
    const doc = {
      id: `doc-${Date.now()}`,
      documentCode: `DOC-2026-00${state.documents.length + 1}`,
      ownerId: currentUser?.id || 'usr-fac-001',
      ecmId: 'ecm-2026-001',
      category: 'EVIDENCE',
      originalName: 'Uploaded_Evidence_Document.pdf',
      storedName: `doc_${Date.now()}.pdf`,
      mimeType: 'application/pdf',
      fileSize: 245000,
      verificationStatus: 'PENDING',
      verifiedById: '',
      verifiedByName: '',
      verificationRemarks: '',
      verifiedAt: '',
      sha256Checksum: 'demo-sha256-checksum',
    };
    state.documents.push(doc);
    saveState(state);
    return ok(doc);
  }

  if (method === 'GET' && path === '/outbox') return ok(state.outboxEvents);
  const outboxSyncMatch = path.match(/^\/outbox\/([^/]+)\/sync$/);
  if (method === 'POST' && (outboxSyncMatch || path === '/outbox/process-all' || path.startsWith('/payroll/'))) {
    state.outboxEvents.forEach((e) => {
      e.status = 'SYNCED';
    });
    saveState(state);
    return ok(state.outboxEvents, 'Payroll integration synced in demo mode');
  }

  const wfMatch = path.match(/^\/workflow-history\/([^/]+)\/([^/]+)$/);
  if (method === 'GET' && wfMatch) {
    return ok([
      {
        id: 'wf-1',
        action: 'CREATED',
        actorRole: 'FACULTY',
        fromState: null,
        toState: 'SUBMITTED',
        remarks: 'Dossier submitted for institutional review.',
        createdAt: '2026-09-08T10:00:00.000Z',
        actor: { role: 'FACULTY', employee: { name: 'Dr. Rahul Sen', employeeId: 'FAC001' } },
      },
      {
        id: 'wf-2',
        action: 'VERIFIED',
        actorRole: 'HOD',
        fromState: 'SUBMITTED',
        toState: 'VERIFIED',
        remarks: 'Departmental verification completed.',
        createdAt: '2026-09-12T15:30:00.000Z',
        actor: { role: 'HOD', employee: { name: 'Dr. Sujit Chatterjee', employeeId: 'HOD001' } },
      },
    ]);
  }

  // --- 10. STAGE 5 GOVERNANCE (APPEALS, PIP, 360, SYSTEM) ---
  if (method === 'GET' && path === '/appeals') return ok(state.appeals);
  if (method === 'POST' && path === '/appeals') {
    const created = {
      id: `app-${Date.now()}`,
      appealCode: `APL-2026-00${state.appeals.length + 1}`,
      facultyId: currentUser?.id || 'usr-fac-001',
      facultyName: currentUser?.name || 'Dr. Rahul Sen',
      status: 'FILED',
      createdAt: new Date().toISOString(),
      ...body,
    };
    state.appeals.push(created);
    saveState(state);
    return ok(created);
  }
  const appealActMatch = path.match(/^\/appeals\/([^/]+)\/(hearing|resolve)$/);
  if (method === 'POST' && appealActMatch) {
    const app = state.appeals.find((a) => a.id === appealActMatch[1]) || state.appeals[0];
    app.status = appealActMatch[2] === 'hearing' ? 'HEARING_SCHEDULED' : body?.decision || 'RESOLVED';
    saveState(state);
    return ok(app);
  }

  if (method === 'GET' && path === '/pips') return ok(state.pips);
  if (method === 'POST' && path === '/pips') {
    const created = {
      id: `pip-${Date.now()}`,
      pipCode: `PIP-2026-00${state.pips.length + 1}`,
      status: 'ACTIVE',
      startDate: new Date().toISOString(),
      checkins: [],
      ...body,
    };
    state.pips.push(created);
    saveState(state);
    return ok(created);
  }
  const pipActMatch = path.match(/^\/pips\/([^/]+)\/(checkin|finalize)$/);
  if (method === 'POST' && pipActMatch) {
    const pip = state.pips.find((p) => p.id === pipActMatch[1]) || state.pips[0];
    if (pipActMatch[2] === 'checkin') {
      pip.checkins.push({ id: `chk-${Date.now()}`, createdAt: new Date().toISOString(), ...body });
    } else {
      pip.status = body?.outcome || 'COMPLETED';
    }
    saveState(state);
    return ok(pip);
  }

  if (method === 'POST' && path === '/feedback-360') {
    const empId = body?.employeeId || 'usr-fac-001';
    state.feedback360[empId] = state.feedback360[empId] || [];
    state.feedback360[empId].push({ id: `fb-${Date.now()}`, ...body });
    saveState(state);
    return ok(state.feedback360[empId]);
  }

  const fbMatch = path.match(/^\/feedback-360\/employee\/([^/]+)$/);
  if (method === 'GET' && fbMatch) {
    const list = state.feedback360[fbMatch[1]] || state.feedback360['usr-fac-001'] || [];
    const avg = (k: string) =>
      list.length ? Math.round(list.reduce((s, x) => s + Number(x[k] || 0), 0) / list.length) : 90;
    return ok({
      employeeId: fbMatch[1],
      totalResponses: list.length,
      averages: {
        pedagogy: avg('pedagogyScore'),
        subjectCommand: avg('subjectCommandScore'),
        punctuality: avg('punctualityScore'),
        collegiality: avg('collegialityScore'),
      },
      responses: list,
    });
  }

  if (method === 'GET' && path === '/system/health/extended') {
    return ok({
      status: 'HEALTHY',
      service: 'TNU HRMS Module III (Frontend Standalone Demo Mode)',
      timestamp: new Date().toISOString(),
      database: {
        engine: 'Client-Side Demo Store (localStorage)',
        connectionStatus: 'CONNECTED',
        queryLatencyMs: 2,
        tablesTracked: 18,
        totalCanonicalRecords: 48,
      },
      runtime: { uptimeSeconds: 3600, memoryUsageMB: 64, nodeVersion: 'Browser Runtime', platform: 'Static / GitHub Pages' },
      disasterRecovery: { slaStatus: 'COMPLIANT', backupEngine: 'DEMO_SNAPSHOT', encryptionStandard: 'SHA-256' },
    });
  }

  if (method === 'POST' && path === '/system/backup') {
    return ok({
      id: `bkp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalRecordCount: 48,
      sha256Checksum: '7c4a8d09ca3762af61e59520943dc26494f8941b',
      status: 'VERIFIED',
    });
  }

  return ok([]);
}
