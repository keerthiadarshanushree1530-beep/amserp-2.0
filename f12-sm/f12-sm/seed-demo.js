const bcrypt = require('bcryptjs');
const crypto = require('crypto');

function getCurrentWeekDates(now) {
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat matching dashboard.js
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - dayOfWeek);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

/**
 * Idempotently seeds synthetic demo data for an isolated demo/local database.
 * Uses $setOnInsert + parallel stage batches so Vercel cold starts finish in <1.5s.
 */
async function seedDemoData(db) {
  const now = new Date();
  const seedTodayStr = now.toISOString().split('T')[0];
  const todayMmDd = now.toISOString().slice(5, 10);

  const [hasOrg, hasSuperAdmin, hasTodayAttendance, hasExpandedDemoV2] = await Promise.all([
    db.collection('organizations').findOne({ shortCode: 'local', deletedDate: null }, { projection: { _id: 1 } }),
    db.collection('users').findOne({ id: '22222222-2222-4222-8222-222222222222', deletedDate: null }, { projection: { _id: 1 } }),
    db.collection('attendances').findOne({ dateVal: seedTodayStr, deletedDate: null }, { projection: { _id: 1 } }),
    db.collection('payments').findOne({ id: 'pay-demo-006', deletedDate: null }, { projection: { _id: 1 } }),
  ]);
  if (hasOrg && hasSuperAdmin && hasTodayAttendance && hasExpandedDemoV2) {
    return;
  }

  const passwordHash = bcrypt.hashSync('LocalTest123', bcrypt.genSaltSync(10));

  // Stage 1: Primary Demo School ('local') + 3 Multi-Campus Demo Schools
  const orgId = '11111111-1111-4111-8111-111111111111';
  const orgDefs = [
    {
      id: orgId,
      name: 'Local Demo School',
      description: 'Flagship K-12 CBSE & STEM Campus (Primary Workspace)',
      regNo: 'LOCAL-REG-001',
      shortCode: 'local',
      email: 'school@localhost.local',
      phone: '+919999999999',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      timezone: 'Asia/Kolkata',
      status: 'ACTIVE',
      module: ['school'],
      memberCount: 18,
      studentCount: 18,
      receiptCount: 1006,
      settings: [
        { key: 'instance_id', value: 'local-mock-instance' },
        { key: 'prefix', value: 'ADM' },
      ],
      createdDate: now,
      createdBy: 'local-seed',
      deletedDate: null,
    },
    {
      id: '11111111-1111-4111-8111-111111111112',
      name: 'Greenwood International Academy',
      description: 'IB & Cambridge Early Years Campus',
      regNo: 'GW-REG-2026-02',
      shortCode: 'greenwood',
      email: 'admissions@greenwood-demo.local',
      phone: '+919845011223',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
      timezone: 'Asia/Kolkata',
      status: 'ACTIVE',
      module: ['school'],
      memberCount: 24,
      studentCount: 120,
      receiptCount: 10,
      settings: [{ key: 'instance_id', value: 'local-mock-instance' }],
      createdDate: new Date(now.getTime() - 10 * 86400000),
      createdBy: 'local-seed',
      deletedDate: null,
    },
    {
      id: '11111111-1111-4111-8111-111111111113',
      name: "St. Xavier's STEM School",
      description: 'Science, Robotics & Senior Secondary Wing',
      regNo: 'SX-REG-2026-03',
      shortCode: 'stxaviers',
      email: 'office@stxaviers-demo.local',
      phone: '+919845099887',
      city: 'Chennai',
      state: 'Tamil Nadu',
      country: 'India',
      timezone: 'Asia/Kolkata',
      status: 'ACTIVE',
      module: ['school'],
      memberCount: 31,
      studentCount: 210,
      receiptCount: 15,
      settings: [{ key: 'instance_id', value: 'local-mock-instance' }],
      createdDate: new Date(now.getTime() - 20 * 86400000),
      createdBy: 'local-seed',
      deletedDate: null,
    },
    {
      id: '11111111-1111-4111-8111-111111111114',
      name: 'Sunrise Montessori Campus',
      description: 'Montessori & Foundational Literacy Center',
      regNo: 'SR-REG-2026-04',
      shortCode: 'sunrise',
      email: 'hello@sunrise-demo.local',
      phone: '+919845077665',
      city: 'Kochi',
      state: 'Kerala',
      country: 'India',
      timezone: 'Asia/Kolkata',
      status: 'ACTIVE',
      module: ['school'],
      memberCount: 12,
      studentCount: 65,
      receiptCount: 5,
      settings: [{ key: 'instance_id', value: 'local-mock-instance' }],
      createdDate: new Date(now.getTime() - 30 * 86400000),
      createdBy: 'local-seed',
      deletedDate: null,
    },
  ];

  await Promise.all(
    orgDefs.map((orgItem) =>
      db.collection('organizations').updateOne(
        { shortCode: orgItem.shortCode, deletedDate: null },
        { $setOnInsert: orgItem },
        { upsert: true }
      )
    )
  );
  const orgDoc = await db.collection('organizations').findOne({ shortCode: 'local', deletedDate: null });

  // Stage 2: Core Users + Extended Faculty, Staff & Guardians
  const userDefs = [
    {
      id: '22222222-2222-4222-8222-222222222221',
      name: 'Local School Admin',
      firstName: 'Local',
      lastName: 'Admin',
      phoneNumber: '+919999999999',
      mobile: '9999999999',
      email: 'local.admin@localhost.local',
      roles: ['ADMIN'],
      orgRole: ['ADMIN'],
      uId: 'LOC001',
      designation: 'Principal / School Admin',
      department: 'Administration',
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Local Super Admin',
      firstName: 'Super',
      lastName: 'Admin',
      phoneNumber: '+918888888888',
      mobile: '8888888888',
      email: 'local.superadmin@localhost.local',
      roles: ['SUPER_ADMIN'],
      orgRole: ['SUPER_ADMIN'],
      uId: 'SUP001',
      designation: 'Platform Super Admin',
      department: 'Executive Board',
    },
    {
      id: '22222222-2222-4222-8222-222222222223',
      name: 'Local Teacher',
      firstName: 'Local',
      lastName: 'Teacher',
      phoneNumber: '+917777777777',
      mobile: '7777777777',
      email: 'local.teacher@localhost.local',
      roles: ['USER'],
      orgRole: ['TEACHER'],
      uId: 'LOC002',
      designation: 'Senior Mathematics Teacher',
      department: 'Mathematics',
    },
    {
      id: '22222222-2222-4222-8222-222222222224',
      name: 'Local Guardian',
      firstName: 'Local',
      lastName: 'Guardian',
      phoneNumber: '+916666666666',
      mobile: '6666666666',
      email: 'local.guardian@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'LOC003',
      designation: 'Parent / Guardian',
      department: 'Family',
    },
    {
      id: '22222222-2222-4222-8222-222222222225',
      name: 'Priya Nair',
      firstName: 'Priya',
      lastName: 'Nair',
      phoneNumber: '+919845100001',
      mobile: '9845100001',
      email: 'priya.nair@localhost.local',
      roles: ['USER'],
      orgRole: ['TEACHER'],
      uId: 'TCH002',
      designation: 'English Literature Teacher',
      department: 'Languages',
    },
    {
      id: '22222222-2222-4222-8222-222222222226',
      name: 'Arjun Menon',
      firstName: 'Arjun',
      lastName: 'Menon',
      phoneNumber: '+919845100002',
      mobile: '9845100002',
      email: 'arjun.menon@localhost.local',
      roles: ['USER'],
      orgRole: ['TEACHER'],
      uId: 'TCH003',
      designation: 'Science & STEM Faculty',
      department: 'Science',
    },
    {
      id: '22222222-2222-4222-8222-222222222227',
      name: 'Kavita Sharma',
      firstName: 'Kavita',
      lastName: 'Sharma',
      phoneNumber: '+919845100003',
      mobile: '9845100003',
      email: 'kavita.sharma@localhost.local',
      roles: ['USER'],
      orgRole: ['TEACHER'],
      uId: 'TCH004',
      designation: 'Social Studies Lead',
      department: 'Humanities',
    },
    {
      id: '22222222-2222-4222-8222-222222222228',
      name: 'Rohan Verma',
      firstName: 'Rohan',
      lastName: 'Verma',
      phoneNumber: '+919845100004',
      mobile: '9845100004',
      email: 'rohan.verma@localhost.local',
      roles: ['USER'],
      orgRole: ['TEACHER'],
      uId: 'TCH005',
      designation: 'Computer Science Instructor',
      department: 'Computer Lab',
    },
    {
      id: '22222222-2222-4222-8222-222222222229',
      name: 'Meera Krishnan',
      firstName: 'Meera',
      lastName: 'Krishnan',
      phoneNumber: '+919845100005',
      mobile: '9845100005',
      email: 'meera.krishnan@localhost.local',
      roles: ['USER'],
      orgRole: ['TEACHER'],
      uId: 'TCH006',
      designation: 'Hindi & Classical Arts',
      department: 'Languages',
    },
    {
      id: '22222222-2222-4222-8222-222222222230',
      name: 'Suresh Babu',
      firstName: 'Suresh',
      lastName: 'Babu',
      phoneNumber: '+919845100006',
      mobile: '9845100006',
      email: 'suresh.babu@localhost.local',
      roles: ['USER'],
      orgRole: ['ADMIN'],
      uId: 'STF001',
      designation: 'Accounts & Fee Coordinator',
      department: 'Finance',
    },
    {
      id: '22222222-2222-4222-8222-222222222231',
      name: 'Anita Joseph',
      firstName: 'Anita',
      lastName: 'Joseph',
      phoneNumber: '+919845100007',
      mobile: '9845100007',
      email: 'anita.joseph@localhost.local',
      roles: ['USER'],
      orgRole: ['ADMIN'],
      uId: 'STF002',
      designation: 'Admissions Counselor',
      department: 'Admissions',
    },
    {
      id: '22222222-2222-4222-8222-222222222232',
      name: 'Deepak Rao',
      firstName: 'Deepak',
      lastName: 'Rao',
      phoneNumber: '+919845100008',
      mobile: '9845100008',
      email: 'deepak.rao@localhost.local',
      roles: ['USER'],
      orgRole: ['STAFF'],
      uId: 'STF003',
      designation: 'Transport & Safety Supervisor',
      department: 'Operations',
    },
    {
      id: '22222222-2222-4222-8222-222222222233',
      name: 'Rajesh Pillai',
      firstName: 'Rajesh',
      lastName: 'Pillai',
      phoneNumber: '+919845200001',
      mobile: '9845200001',
      email: 'rajesh.pillai@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'GRD002',
    },
    {
      id: '22222222-2222-4222-8222-222222222234',
      name: 'Lakshmi Iyer',
      firstName: 'Lakshmi',
      lastName: 'Iyer',
      phoneNumber: '+919845200002',
      mobile: '9845200002',
      email: 'lakshmi.iyer@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'GRD003',
    },
    {
      id: '22222222-2222-4222-8222-222222222235',
      name: 'Vikram Bhat',
      firstName: 'Vikram',
      lastName: 'Bhat',
      phoneNumber: '+919845200003',
      mobile: '9845200003',
      email: 'vikram.bhat@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'GRD004',
    },
    {
      id: '22222222-2222-4222-8222-222222222236',
      name: 'Sunita Reddy',
      firstName: 'Sunita',
      lastName: 'Reddy',
      phoneNumber: '+919845200004',
      mobile: '9845200004',
      email: 'sunita.reddy@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'GRD005',
    },
    {
      id: '22222222-2222-4222-8222-222222222237',
      name: 'Manoj Nair',
      firstName: 'Manoj',
      lastName: 'Nair',
      phoneNumber: '+919845200005',
      mobile: '9845200005',
      email: 'manoj.nair@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'GRD006',
    },
    {
      id: '22222222-2222-4222-8222-222222222238',
      name: 'Divya Kapoor',
      firstName: 'Divya',
      lastName: 'Kapoor',
      phoneNumber: '+919845200006',
      mobile: '9845200006',
      email: 'divya.kapoor@localhost.local',
      roles: ['USER'],
      orgRole: ['PARENT'],
      uId: 'GRD007',
    },
  ];

  await Promise.all([
    db.collection('organizations').updateOne(
      { _id: orgDoc._id, studentCount: { $lt: 18 } },
      { $set: { studentCount: 18, memberCount: 18, receiptCount: 1006 } }
    ),
    ...userDefs.map((u) =>
      db.collection('users').updateOne(
        { phoneNumber: u.phoneNumber },
        {
          $setOnInsert: {
            id: u.id,
            name: u.name,
            firstName: u.firstName,
            lastName: u.lastName,
            phoneNumber: u.phoneNumber,
            mobile: u.mobile,
            email: u.email,
            password: passwordHash,
            roles: u.roles,
            isActive: true,
            isLoggedIn: false,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
  ]);

  const savedUsers = await db
    .collection('users')
    .find({ phoneNumber: { $in: userDefs.map((u) => u.phoneNumber) } })
    .toArray();
  const userDocsById = {};
  for (const su of savedUsers) {
    const def = userDefs.find((d) => d.phoneNumber === su.phoneNumber);
    if (def) userDocsById[def.id] = su;
  }

  const adminUser = userDocsById['22222222-2222-4222-8222-222222222221'];
  const teacherUser = userDocsById['22222222-2222-4222-8222-222222222223'];
  const guardianUser = userDocsById['22222222-2222-4222-8222-222222222224'];
  const teacherPriya = userDocsById['22222222-2222-4222-8222-222222222225'];
  const teacherArjun = userDocsById['22222222-2222-4222-8222-222222222226'];
  const teacherKavita = userDocsById['22222222-2222-4222-8222-222222222227'];
  const teacherRohan = userDocsById['22222222-2222-4222-8222-222222222228'];

  // Stage 3: OrganizationMemberLinks + Academic Years + Lookups + Subjects
  const academicId = '33333333-3333-4333-8333-333333333331';
  const religionNames = ['Hindu', 'Christian', 'Muslim', 'Sikh'];
  const casteNames = ['General', 'OBC', 'SC', 'ST'];
  const categoryNames = ['Regular', 'RTE Quota', 'Staff Child', 'Merit Entry'];
  const houseNames = ['Ruby House', 'Sapphire House', 'Emerald House', 'Topaz House'];
  const waiverCatNames = ['Merit Scholarship', 'Sibling Discount', 'Staff Ward Concession'];
  const subjectDefs = [
    { id: '77777777-7777-4777-8777-777777777771', name: 'Mathematics', code: 'MATH101' },
    { id: '77777777-7777-4777-8777-777777777772', name: 'English', code: 'ENG101' },
    { id: '77777777-7777-4777-8777-777777777773', name: 'Science & Discovery', code: 'SCI101' },
    { id: '77777777-7777-4777-8777-777777777774', name: 'Social Studies', code: 'SOC101' },
    { id: '77777777-7777-4777-8777-777777777775', name: 'Computer Science', code: 'CS101' },
    { id: '77777777-7777-4777-8777-777777777776', name: 'Hindi', code: 'HIN101' },
    { id: '77777777-7777-4777-8777-777777777777', name: 'Art & Robotics', code: 'ART101' },
  ];

  await Promise.all([
    ...userDefs.map((u) => {
      const savedUser = userDocsById[u.id];
      return db.collection('organizationmemberlinks').updateOne(
        { orgId: orgDoc.id, user: savedUser._id, deletedDate: null },
        {
          $setOnInsert: {
            id: crypto.randomUUID(),
            orgId: orgDoc.id,
            user: savedUser._id,
            uId: u.uId,
            role: u.orgRole,
            designation: u.designation || '',
            department: u.department || '',
            employeeId: u.uId,
            status: 'ACTIVE',
            isActive: true,
            requestStatus: 'ACCEPTED',
            createdDate: now,
            createdBy: adminUser.id,
            deletedDate: null,
          },
        },
        { upsert: true }
      );
    }),
    db.collection('academics').updateOne(
      { orgId: orgDoc.id, name: '2026-2027', deletedDate: null },
      {
        $setOnInsert: {
          id: academicId,
          orgId: orgDoc.id,
          name: '2026-2027',
          isActive: true,
          startDate: new Date('2026-06-01T00:00:00.000Z'),
          endDate: new Date('2027-03-31T00:00:00.000Z'),
          startYear: '2026',
          endYear: '2027',
          startMonth: '06',
          endMonth: '03',
          createdBy: adminUser.id,
          createdDate: now,
          lastUpdatedDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    ),
    db.collection('academics').updateOne(
      { orgId: orgDoc.id, name: '2025-2026', deletedDate: null },
      {
        $setOnInsert: {
          id: '33333333-3333-4333-8333-333333333330',
          orgId: orgDoc.id,
          name: '2025-2026',
          isActive: false,
          startDate: new Date('2025-06-01T00:00:00.000Z'),
          endDate: new Date('2026-03-31T00:00:00.000Z'),
          startYear: '2025',
          endYear: '2026',
          startMonth: '06',
          endMonth: '03',
          createdBy: adminUser.id,
          createdDate: new Date(now.getTime() - 365 * 86400000),
          lastUpdatedDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    ),
    ...subjectDefs.map((s) =>
      db.collection('subjects').updateOne(
        { orgId: orgDoc.id, code: s.code, deletedDate: null },
        {
          $setOnInsert: {
            id: s.id,
            orgId: orgDoc.id,
            name: s.name,
            code: s.code,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
  ]);

  const [academicDoc, subDocs] = await Promise.all([
    db.collection('academics').findOne({ orgId: orgDoc.id, name: '2026-2027', deletedDate: null }),
    db.collection('subjects').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
  ]);

  // Stage 4: Classes + Metadata Collections
  const classDefs = [
    { id: '44444444-4444-4444-8444-444444444441', name: 'Grade 1', code: 'G1', minAttendance: '75', syllabus: 'CBSE' },
    { id: '44444444-4444-4444-8444-444444444442', name: 'Grade 2', code: 'G2', minAttendance: '75', syllabus: 'CBSE' },
    { id: '44444444-4444-4444-8444-444444444443', name: 'Grade 3', code: 'G3', minAttendance: '75', syllabus: 'CBSE' },
    { id: '44444444-4444-4444-8444-444444444444', name: 'Grade 4', code: 'G4', minAttendance: '80', syllabus: 'CBSE' },
    { id: '44444444-4444-4444-8444-444444444445', name: 'Grade 5', code: 'G5', minAttendance: '80', syllabus: 'CBSE' },
  ];

  await Promise.all([
    ...classDefs.map((c) =>
      db.collection('classes').updateOne(
        { orgId: orgDoc.id, name: c.name, deletedDate: null },
        {
          $setOnInsert: {
            id: c.id,
            orgId: orgDoc.id,
            academicId: academicDoc.id,
            academic: academicDoc._id,
            name: c.name,
            code: c.code,
            isActive: true,
            minAttendance: c.minAttendance,
            totalWorkingDays: '210',
            syllabus: c.syllabus,
            description: `${c.name} Core Curriculum`,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...religionNames.map((n, i) =>
      db.collection('religions').updateOne(
        { orgId: orgDoc.id, name: n, deletedDate: null },
        {
          $setOnInsert: {
            id: `61111111-1111-4111-8111-11111111110${i + 1}`,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            name: n,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...casteNames.map((n, i) =>
      db.collection('castes').updateOne(
        { orgId: orgDoc.id, name: n, deletedDate: null },
        {
          $setOnInsert: {
            id: `62222222-2222-4222-8222-22222222220${i + 1}`,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            religionId: '61111111-1111-4111-8111-111111111101',
            name: n,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...categoryNames.map((n, i) =>
      db.collection('categories').updateOne(
        { orgId: orgDoc.id, name: n, deletedDate: null },
        {
          $setOnInsert: {
            id: `63333333-3333-4333-8333-33333333330${i + 1}`,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            name: n,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...houseNames.map((n, i) =>
      db.collection('houses').updateOne(
        { orgId: orgDoc.id, name: n, deletedDate: null },
        {
          $setOnInsert: {
            id: `64444444-4444-4444-8444-44444444440${i + 1}`,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            name: n,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...waiverCatNames.map((n, i) =>
      db.collection('feewaivercategories').updateOne(
        { orgId: orgDoc.id, name: n, deletedDate: null },
        {
          $setOnInsert: {
            id: `65555555-5555-4555-8555-55555555550${i + 1}`,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            name: n,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
  ]);

  const [savedClasses, religionDocs, casteDocs, categoryDocs, houseDocs, waiverCatDocs] = await Promise.all([
    db.collection('classes').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('religions').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('castes').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('categories').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('houses').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('feewaivercategories').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
  ]);

  const classDocs = {};
  for (const cd of savedClasses) {
    if (cd.code) classDocs[cd.code] = cd;
  }

  // Stage 5: Divisions + Parent Fee Categories
  const divDefs = [
    { id: '55555555-5555-4555-8555-555555555551', classCode: 'G1', name: 'A', teacher: teacherUser, studentCount: 4 },
    { id: '55555555-5555-4555-8555-555555555552', classCode: 'G1', name: 'B', teacher: teacherPriya, studentCount: 3 },
    { id: '55555555-5555-4555-8555-555555555553', classCode: 'G2', name: 'A', teacher: teacherArjun, studentCount: 3 },
    { id: '55555555-5555-4555-8555-555555555554', classCode: 'G2', name: 'B', teacher: teacherKavita, studentCount: 2 },
    { id: '55555555-5555-4555-8555-555555555555', classCode: 'G3', name: 'A', teacher: teacherRohan, studentCount: 2 },
    { id: '55555555-5555-4555-8555-555555555556', classCode: 'G4', name: 'A', teacher: teacherPriya, studentCount: 2 },
    { id: '55555555-5555-4555-8555-555555555557', classCode: 'G5', name: 'A', teacher: teacherArjun, studentCount: 2 },
  ];

  const parentFeeCatDefs = [
    { id: 'f1111111-1111-4111-8111-111111111101', name: 'Tuition & Academic Fee', receiptNoPrefix: 'TUI', group: 'Academic' },
    { id: 'f1111111-1111-4111-8111-111111111102', name: 'Transport & Bus Fee', receiptNoPrefix: 'TRN', group: 'Transport' },
    { id: 'f1111111-1111-4111-8111-111111111103', name: 'Exam & STEM Lab Fee', receiptNoPrefix: 'EXM', group: 'Labs' },
    { id: 'f1111111-1111-4111-8111-111111111104', name: 'Annual Development Fee', receiptNoPrefix: 'DEV', group: 'Annual' },
  ];

  await Promise.all([
    ...divDefs.map((d) => {
      const cDoc = classDocs[d.classCode];
      return db.collection('divisions').updateOne(
        { orgId: orgDoc.id, classId: cDoc.id, name: d.name, deletedDate: null },
        {
          $setOnInsert: {
            id: d.id,
            orgId: orgDoc.id,
            classId: cDoc.id,
            class: cDoc._id,
            name: d.name,
            maxNumberStudents: 40,
            teacher: d.teacher._id,
            teacherId: d.teacher.id,
            isActive: true,
            studentCount: d.studentCount,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      );
    }),
    ...parentFeeCatDefs.map((fc) =>
      db.collection('feecategories').updateOne(
        { orgId: orgDoc.id, name: fc.name, parentId: null, deletedDate: null },
        {
          $setOnInsert: {
            id: fc.id,
            orgId: orgDoc.id,
            academicId: academicDoc.id,
            name: fc.name,
            receiptNoPrefix: fc.receiptNoPrefix,
            group: fc.group,
            parentId: null,
            description: `${fc.name} head`,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
  ]);

  const [savedDivs, savedParentFees] = await Promise.all([
    db.collection('divisions').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('feecategories').find({ orgId: orgDoc.id, parentId: null, deletedDate: null }).toArray(),
  ]);

  const divDocs = {};
  for (const dDef of divDefs) {
    const cDoc = classDocs[dDef.classCode];
    const found = savedDivs.find((sd) => sd.classId === cDoc.id && sd.name === dDef.name);
    if (found) divDocs[`${dDef.classCode}-${dDef.name}`] = found;
  }
  const parentFeeByName = {};
  for (const pf of savedParentFees) parentFeeByName[pf.name] = pf;

  // Stage 6: Students (18) + DivisionSubjectTeacherLinks + SubFeeCategories
  const parentPool = [
    guardianUser,
    userDocsById['22222222-2222-4222-8222-222222222233'],
    userDocsById['22222222-2222-4222-8222-222222222234'],
    userDocsById['22222222-2222-4222-8222-222222222235'],
    userDocsById['22222222-2222-4222-8222-222222222236'],
    userDocsById['22222222-2222-4222-8222-222222222237'],
    userDocsById['22222222-2222-4222-8222-222222222238'],
  ];

  const studentSeeds = [
    { num: '01', first: 'Aarav', last: 'Demo', gender: 'Male', blood: 'O+', divKey: 'G1-A', dob: '2019-05-15', dobDate: '05-15', roll: '1', parentIdx: 0 },
    { num: '02', first: 'Diya', last: 'Pillai', gender: 'Female', blood: 'A+', divKey: 'G1-A', dob: `2019-${todayMmDd}`, dobDate: todayMmDd, roll: '2', parentIdx: 1 },
    { num: '03', first: 'Vivaan', last: 'Iyer', gender: 'Male', blood: 'B+', divKey: 'G1-A', dob: '2019-08-22', dobDate: '08-22', roll: '3', parentIdx: 2 },
    { num: '04', first: 'Ananya', last: 'Bhat', gender: 'Female', blood: 'AB+', divKey: 'G1-A', dob: '2019-11-04', dobDate: '11-04', roll: '4', parentIdx: 3 },
    { num: '05', first: 'Ishaan', last: 'Reddy', gender: 'Male', blood: 'O+', divKey: 'G1-B', dob: '2019-03-18', dobDate: '03-18', roll: '1', parentIdx: 4 },
    { num: '06', first: 'Saanvi', last: 'Nair', gender: 'Female', blood: 'A-', divKey: 'G1-B', dob: `2019-${todayMmDd}`, dobDate: todayMmDd, roll: '2', parentIdx: 5 },
    { num: '07', first: 'Kabir', last: 'Kapoor', gender: 'Male', blood: 'B-', divKey: 'G1-B', dob: '2019-09-10', dobDate: '09-10', roll: '3', parentIdx: 6 },
    { num: '08', first: 'Meera', last: 'Menon', gender: 'Female', blood: 'O-', divKey: 'G2-A', dob: '2018-04-12', dobDate: '04-12', roll: '1', parentIdx: 0 },
    { num: '09', first: 'Reyansh', last: 'Sharma', gender: 'Male', blood: 'A+', divKey: 'G2-A', dob: '2018-07-19', dobDate: '07-19', roll: '2', parentIdx: 1 },
    { num: '10', first: 'Aadhya', last: 'Verma', gender: 'Female', blood: 'B+', divKey: 'G2-A', dob: '2018-10-25', dobDate: '10-25', roll: '3', parentIdx: 2 },
    { num: '11', first: 'Arnav', last: 'Krishnan', gender: 'Male', blood: 'O+', divKey: 'G2-B', dob: '2018-02-14', dobDate: '02-14', roll: '1', parentIdx: 3 },
    { num: '12', first: 'Pari', last: 'Joseph', gender: 'Female', blood: 'AB-', divKey: 'G2-B', dob: '2018-06-30', dobDate: '06-30', roll: '2', parentIdx: 4 },
    { num: '13', first: 'Rohan', last: 'Rao', gender: 'Male', blood: 'A+', divKey: 'G3-A', dob: '2017-01-21', dobDate: '01-21', roll: '1', parentIdx: 5 },
    { num: '14', first: 'Niharika', last: 'Nair', gender: 'Female', blood: 'B+', divKey: 'G3-A', dob: '2017-12-03', dobDate: '12-03', roll: '2', parentIdx: 6 },
    { num: '15', first: 'Siddharth', last: 'Iyer', gender: 'Male', blood: 'O+', divKey: 'G4-A', dob: '2016-05-09', dobDate: '05-09', roll: '1', parentIdx: 1 },
    { num: '16', first: 'Tara', last: 'Pillai', gender: 'Female', blood: 'A+', divKey: 'G4-A', dob: '2016-08-17', dobDate: '08-17', roll: '2', parentIdx: 2 },
    { num: '17', first: 'Yuvraj', last: 'Bhat', gender: 'Male', blood: 'B+', divKey: 'G5-A', dob: '2015-03-27', dobDate: '03-27', roll: '1', parentIdx: 3 },
    { num: '18', first: 'Kavya', last: 'Reddy', gender: 'Female', blood: 'O+', divKey: 'G5-A', dob: '2015-11-11', dobDate: '11-11', roll: '2', parentIdx: 4 },
  ];

  const subFeeCatDefs = [
    {
      id: 'f2222222-2222-4222-8222-222222222201',
      parent: parentFeeByName['Tuition & Academic Fee'],
      name: 'Installment Tuition Fee',
      amount: '4500',
      totalAmount: '13500',
      feeType: 'Term',
      fineAmount: '100',
      dates: [
        { id: 'fd-demo-001', startDate: '2026-06-01', dueDate: '2026-06-15', endDate: '2026-06-30' },
        { id: 'fd-demo-002', startDate: '2026-10-01', dueDate: '2026-10-15', endDate: '2026-10-31' },
        { id: 'fd-demo-003', startDate: '2027-01-01', dueDate: '2027-01-15', endDate: '2027-01-31' },
      ],
    },
    {
      id: 'f2222222-2222-4222-8222-222222222202',
      parent: parentFeeByName['Transport & Bus Fee'],
      name: 'School Bus Zone A',
      amount: '1500',
      totalAmount: '4500',
      feeType: 'Term',
      fineAmount: '50',
      dates: [
        { id: 'fd-demo-004', startDate: '2026-06-01', dueDate: '2026-06-20', endDate: '2026-06-30' },
        { id: 'fd-demo-005', startDate: '2026-10-01', dueDate: '2026-10-20', endDate: '2026-10-31' },
        { id: 'fd-demo-006', startDate: '2027-01-01', dueDate: '2027-01-20', endDate: '2027-01-31' },
      ],
    },
    {
      id: 'f2222222-2222-4222-8222-222222222203',
      parent: parentFeeByName['Exam & STEM Lab Fee'],
      name: 'Robotics & Science Lab Kit',
      amount: '1200',
      totalAmount: '1200',
      feeType: 'One Time',
      fineAmount: '0',
      dates: [
        { id: 'fd-demo-007', startDate: '2026-07-01', dueDate: '2026-07-15', endDate: '2026-07-31' },
      ],
    },
  ];

  await Promise.all([
    ...studentSeeds.map((s, i) => {
      const [cCode] = s.divKey.split('-');
      const cDoc = classDocs[cCode];
      const dDoc = divDocs[s.divKey];
      const pUser = parentPool[s.parentIdx];
      const sUuid = s.num === '01' ? '66666666-6666-4666-8666-666666666661' : `66666666-6666-4666-8666-6666666666${s.num}`;
      const relDoc = religionDocs[i % religionDocs.length];
      const cstDoc = casteDocs[i % casteDocs.length];
      const catDoc = categoryDocs[i % categoryDocs.length];
      const hsDoc = houseDocs[i % houseDocs.length];
      const wvDoc = i % 3 === 0 ? waiverCatDocs[0] : i % 4 === 0 ? waiverCatDocs[1] : null;
      return db.collection('students').updateOne(
        { orgId: orgDoc.id, uniqueId: `LOCAL-STU-0${s.num}`, deletedDate: null },
        {
          $setOnInsert: {
            id: sUuid,
            orgId: orgDoc.id,
            parent: pUser._id,
            parentId: pUser.id,
            class: cDoc._id,
            classId: cDoc.id,
            division: dDoc._id,
            divisionId: dDoc.id,
            academicYear: academicDoc._id,
            academicYearId: academicDoc.id,
            uniqueId: `LOCAL-STU-0${s.num}`,
            regNo: `REG-2026-0${s.num}`,
            joiningDate: now,
            firstName: s.first,
            lastName: s.last,
            dob: s.dob,
            dobDate: s.dobDate,
            gender: s.gender,
            blood: s.blood,
            rollNo: s.roll,
            religion: relDoc.id,
            religionVal: relDoc._id,
            caste: cstDoc.id,
            casteVal: cstDoc._id,
            category: catDoc.id,
            categoryVal: catDoc._id,
            house: hsDoc.id,
            houseVal: hsDoc._id,
            ...(wvDoc ? { feeWaiverCategory: wvDoc.id, feeWaiverCategoryVal: wvDoc._id } : {}),
            aadhar: `0000000000${s.num}`,
            city: 'Bengaluru',
            state: 'Karnataka',
            country: 'India',
            pin: '560001',
            guardianName: pUser.name,
            guardianPhone: pUser.phoneNumber,
            isActive: true,
            isWithdraw: false,
            isArchived: false,
            createdBy: adminUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      );
    }),
    ...divDefs.map((dDef) => {
      const divDoc = divDocs[`${dDef.classCode}-${dDef.name}`];
      const clsDoc = classDocs[dDef.classCode];
      return db.collection('divisionsubjectteacherlinks').updateOne(
        { orgId: orgDoc.id, divisionId: divDoc.id, teacherId: dDef.teacher.id, deletedDate: null },
        {
          $setOnInsert: {
            id: crypto.randomUUID(),
            orgId: orgDoc.id,
            academicId: academicDoc.id,
            academic: academicDoc._id,
            classId: clsDoc.id,
            class: clsDoc._id,
            divisionId: divDoc.id,
            division: divDoc._id,
            subjectId: subDocs.slice(0, 4).map((x) => x.id).join(','),
            teacherId: dDef.teacher.id,
            teacher: dDef.teacher._id,
            createdBy: adminUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      );
    }),
    ...subFeeCatDefs.map((sc) =>
      db.collection('feecategories').updateOne(
        { orgId: orgDoc.id, name: sc.name, deletedDate: null },
        {
          $setOnInsert: {
            id: sc.id,
            orgId: orgDoc.id,
            academicId: academicDoc.id,
            name: sc.name,
            parentId: sc.parent.id,
            feeCategory: sc.parent._id,
            description: `${sc.name} for academic year 2026-2027`,
            amount: sc.amount,
            totalAmount: sc.totalAmount,
            feeType: sc.feeType,
            fineAmount: sc.fineAmount,
            fineType: 'Fixed',
            maxFineAmount: '500',
            isFineAdded: sc.fineAmount !== '0',
            dueDates: sc.dates.map((d) => d.dueDate),
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
  ]);

  const [studentDocs, savedSubFees] = await Promise.all([
    db.collection('students').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('feecategories').find({ orgId: orgDoc.id, parentId: { $ne: null }, deletedDate: null }).toArray(),
  ]);

  const subFeeByName = {};
  for (const sf of savedSubFees) subFeeByName[sf.name] = sf;
  const mathDoc = subDocs.find((x) => x.code === 'MATH101') || subDocs[0];
  const engDoc = subDocs.find((x) => x.code === 'ENG101') || subDocs[0];
  const sciDoc = subDocs.find((x) => x.code === 'SCI101') || subDocs[0];
  const g1ADiv = divDocs['G1-A'];
  const g1BDiv = divDocs['G1-B'];
  const g2ADiv = divDocs['G2-A'];
  const g1Class = classDocs['G1'];
  const tuitionSub = subFeeByName['Installment Tuition Fee'];

  // Stage 7: StudentClassLinks, Notices, Homeworks, Classworks, StudyMaterials, Albums, Imports, FeeDates, FeeWaivers, FeeAllocation
  const feeDateWrites = [];
  for (const sc of subFeeCatDefs) {
    const savedSub = subFeeByName[sc.name];
    if (!savedSub) continue;
    for (const dt of sc.dates) {
      feeDateWrites.push(
        db.collection('feedates').updateOne(
          { orgId: orgDoc.id, subFeeCategoryId: savedSub.id, dueDate: dt.dueDate, deletedDate: null },
          {
            $setOnInsert: {
              id: dt.id,
              orgId: orgDoc.id,
              academicId: academicDoc.id,
              subFeeCategory: savedSub._id,
              subFeeCategoryId: savedSub.id,
              startDate: dt.startDate,
              dueDate: dt.dueDate,
              endDate: dt.endDate,
              amount: sc.amount,
              isActive: true,
              createdBy: adminUser.id,
              createdDate: now,
              lastUpdatedDate: now,
              deletedDate: null,
            },
          },
          { upsert: true }
        )
      );
    }
  }

  const noticeDefs = [
    { id: '99999999-9999-4999-8999-999999999991', name: 'Welcome to Term 2026-27', message: 'Classes for Grade 1 - A run Mon to Fri, 9:00 AM to 3:00 PM.', priority: 'HIGH' },
    { id: '99999999-9999-4999-8999-999999999992', name: 'STEM & Robotics Exhibition', message: 'Annual school Science & Robotics Exhibition will be held next Friday in Main Auditorium.', priority: 'MEDIUM' },
    { id: '99999999-9999-4999-8999-999999999993', name: 'Parent-Teacher Conference', message: 'Term 1 progress review scheduled on Saturday from 9:30 AM to 1:00 PM.', priority: 'HIGH' },
    { id: '99999999-9999-4999-8999-999999999994', name: 'Sports Day Practice', message: 'All students should carry house T-shirts every Wednesday for relay practice.', priority: 'LOW' },
  ];

  const hwDefs = [
    { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', title: 'Numbers 1 to 50 Practice', description: 'Complete worksheet exercises 1 to 10 in your Maths notebook.', subj: mathDoc },
    { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', title: 'English Reading & Phonics', description: 'Read Chapter 2 aloud and underline 10 action verbs.', subj: engDoc },
    { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', title: 'Plant Parts Observation', description: 'Draw and label root, stem, leaf, and flower in Science workbook.', subj: sciDoc },
  ];

  const cwDefs = [
    { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', title: 'Addition & Place Value Intro', description: 'Practiced single-digit addition tables on the board.', subj: mathDoc },
    { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', title: 'Sentence Building Workshop', description: 'Practiced nouns and verbs with interactive flashcards.', subj: engDoc },
  ];

  const smDefs = [
    { id: 'sm-demo-001', title: 'Grade 1 Mental Math Handbook', description: 'Number bonds and visual counting exercises', subj: mathDoc },
    { id: 'sm-demo-002', title: 'Reading Comprehension Workbook', description: 'Short illustrated stories with questions', subj: engDoc },
    { id: 'sm-demo-003', title: 'Everyday Science Experiments', description: 'Safe home experiments for young learners', subj: sciDoc },
  ];

  const dueStr = new Date(now.getTime() + 2 * 86400000).toISOString().slice(0, 10);
  const allDivIds = Object.values(divDocs).map((d) => d.id);
  const allClassIds = Object.values(classDocs).map((c) => c.id);

  await Promise.all([
    ...feeDateWrites,
    ...studentDocs.map((sDoc) =>
      db.collection('studentclasslinks').updateOne(
        { orgId: orgDoc.id, studentId: sDoc.id, academicId: academicDoc.id, deletedDate: null },
        {
          $setOnInsert: {
            id: crypto.randomUUID(),
            orgId: orgDoc.id,
            student: sDoc._id,
            studentId: sDoc.id,
            class: sDoc.class,
            classId: sDoc.classId,
            division: sDoc.division,
            divisionId: sDoc.divisionId,
            academic: academicDoc._id,
            academicId: academicDoc.id,
            isActive: true,
            createdBy: adminUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...noticeDefs.map((nItem) =>
      db.collection('notices').updateOne(
        { orgId: orgDoc.id, id: nItem.id },
        {
          $setOnInsert: {
            id: nItem.id,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            name: nItem.name,
            message: nItem.message,
            priority: nItem.priority,
            isActive: true,
            isPublic: true,
            reference: 'DIVISION',
            classId: [g1Class.id],
            divisionId: [g1ADiv.id],
            teacher: teacherUser._id,
            createdBy: teacherUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...hwDefs.map((hw) =>
      db.collection('homeworks').updateOne(
        { orgId: orgDoc.id, id: hw.id },
        {
          $setOnInsert: {
            id: hw.id,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            title: hw.title,
            description: hw.description,
            subjectId: hw.subj.id,
            subject: hw.subj._id,
            dueDate: dueStr,
            teacher: teacherUser._id,
            reference: 'DIVISION',
            classId: g1Class.id,
            divisionId: g1ADiv.id,
            isActive: true,
            createdBy: teacherUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...cwDefs.map((cw) =>
      db.collection('classworks').updateOne(
        { orgId: orgDoc.id, id: cw.id },
        {
          $setOnInsert: {
            id: cw.id,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            title: cw.title,
            description: cw.description,
            subjectId: cw.subj.id,
            subject: cw.subj._id,
            teacher: teacherUser._id,
            reference: 'DIVISION',
            classId: g1Class.id,
            divisionId: g1ADiv.id,
            isActive: true,
            createdBy: teacherUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    ...smDefs.map((sm) =>
      db.collection('studymaterials').updateOne(
        { orgId: orgDoc.id, id: sm.id },
        {
          $setOnInsert: {
            id: sm.id,
            orgId: orgDoc.id,
            academicYearId: academicDoc.id,
            title: sm.title,
            description: sm.description,
            subjectId: sm.subj.id,
            subject: sm.subj._id,
            teacher: teacherUser._id,
            reference: 'DIVISION',
            classId: g1Class.id,
            divisionId: [g1ADiv.id],
            isActive: true,
            createdBy: teacherUser.id,
            createdDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    ),
    db.collection('albums').updateOne(
      { orgId: orgDoc.id, id: 'alb-demo-001' },
      {
        $setOnInsert: {
          id: 'alb-demo-001',
          orgId: orgDoc.id,
          academicYearId: academicDoc.id,
          title: 'Annual STEM & Robotics Fair 2026',
          reference: 'DIVISION',
          classId: g1Class.id,
          divisionId: [g1ADiv.id],
          teacher: teacherUser._id,
          isActive: true,
          likeCount: 14,
          createdBy: teacherUser.id,
          createdDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    ),
    db.collection('imports').updateOne(
      { orgId: orgDoc.id, id: 'imp-demo-001' },
      {
        $setOnInsert: {
          id: 'imp-demo-001',
          orgId: orgDoc.id,
          academicId: academicDoc.id,
          academic: academicDoc._id,
          reference: 'STUDENT',
          title: 'Grade 1 & 2 Batch Onboarding 2026-27',
          itemCount: 12,
          importedCount: 12,
          item: [],
          isActive: true,
          status: 'COMPLETED',
          createdBy: adminUser.id,
          createdDate: new Date(now.getTime() - 3 * 86400000),
          lastUpdatedDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    ),
    db.collection('feewaivers').updateOne(
      { orgId: orgDoc.id, id: 'fw-demo-001' },
      {
        $setOnInsert: {
          id: 'fw-demo-001',
          orgId: orgDoc.id,
          academicId: academicDoc.id,
          feeCategoryId: parentFeeByName['Tuition & Academic Fee'].id,
          feeCategory: parentFeeByName['Tuition & Academic Fee']._id,
          subFeeCategoryId: tuitionSub.id,
          subFeeCategory: tuitionSub._id,
          exemptionDeduction: 'Deduction',
          categoryGender: 'Category',
          category: waiverCatDocs[0].id,
          deductionType: 'Percentage',
          deductionAmount: '25',
          createdBy: adminUser.id,
          createdDate: now,
          lastUpdatedDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    ),
    db.collection('feeallocations').updateOne(
      { orgId: orgDoc.id, id: 'fa-demo-001' },
      {
        $setOnInsert: {
          id: 'fa-demo-001',
          orgId: orgDoc.id,
          academicId: academicDoc.id,
          feeFor: '1',
          feeForVal: 'All Batches',
          amount: tuitionSub.totalAmount,
          feeCategory: parentFeeByName['Tuition & Academic Fee']._id,
          feeCategoryId: parentFeeByName['Tuition & Academic Fee'].id,
          subFeeCategory: tuitionSub._id,
          subFeeCategoryId: tuitionSub.id,
          classId: allClassIds.join(','),
          divisionId: allDivIds.join(','),
          studentId: '',
          isActive: true,
          isPaid: false,
          createdBy: adminUser.id,
          createdDate: now,
          lastUpdatedDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    ),
  ]);

  const [savedHwDocs, savedCwDocs, tuitionDates, allocDoc] = await Promise.all([
    db.collection('homeworks').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('classworks').find({ orgId: orgDoc.id, deletedDate: null }).toArray(),
    db.collection('feedates').find({ orgId: orgDoc.id, subFeeCategoryId: tuitionSub.id, deletedDate: null }).sort({ dueDate: 1 }).toArray(),
    db.collection('feeallocations').findOne({ orgId: orgDoc.id, id: 'fa-demo-001' }),
  ]);

  // Stage 8: Student links (HW/CW), Multi-day Attendances, FeeCollections, and Payments
  const finalOps = [];
  const g1AStudents = studentDocs.filter((st) => st.divisionId === g1ADiv.id);

  for (const hwDoc of savedHwDocs) {
    for (const stu of g1AStudents) {
      finalOps.push(
        db.collection('homeworkstudentlinks').updateOne(
          { orgId: orgDoc.id, homeworkId: hwDoc.id, studentId: stu.id },
          {
            $setOnInsert: {
              id: crypto.randomUUID(),
              orgId: orgDoc.id,
              homeworkId: hwDoc.id,
              homework: hwDoc._id,
              subjectId: hwDoc.subjectId,
              subject: hwDoc.subject,
              studentId: stu.id,
              student: stu._id,
              classId: g1Class.id,
              divisionId: g1ADiv.id,
              dueDate: hwDoc.dueDate,
              isCompleted: false,
              addedBy: teacherUser._id,
              createdBy: teacherUser.id,
              createdDate: now,
              deletedDate: null,
            },
          },
          { upsert: true }
        )
      );
    }
  }

  for (const cwDoc of savedCwDocs) {
    for (const stu of g1AStudents) {
      finalOps.push(
        db.collection('classworkstudentlinks').updateOne(
          { orgId: orgDoc.id, classworkId: cwDoc.id, studentId: stu.id },
          {
            $setOnInsert: {
              id: crypto.randomUUID(),
              orgId: orgDoc.id,
              classworkId: cwDoc.id,
              classwork: cwDoc._id,
              subjectId: cwDoc.subjectId,
              subject: cwDoc.subject,
              studentId: stu.id,
              student: stu._id,
              classId: g1Class.id,
              divisionId: g1ADiv.id,
              isCompleted: true,
              addedBy: teacherUser._id,
              createdBy: teacherUser.id,
              createdDate: now,
              deletedDate: null,
            },
          },
          { upsert: true }
        )
      );
    }
  }

  const weekDates = getCurrentWeekDates(now);
  const divAttendanceBatches = [
    { div: g1ADiv, cls: g1Class, list: g1AStudents },
    { div: g1BDiv, cls: g1Class, list: studentDocs.filter((st) => st.divisionId === g1BDiv.id) },
    { div: g2ADiv, cls: classDocs['G2'], list: studentDocs.filter((st) => st.divisionId === g2ADiv.id) },
  ];

  for (let dIdx = 1; dIdx <= 5; dIdx++) {
    const targetDate = weekDates[dIdx];
    if (!targetDate || targetDate > seedTodayStr) continue;
    for (let bIdx = 0; bIdx < divAttendanceBatches.length; bIdx++) {
      const batch = divAttendanceBatches[bIdx];
      if (!batch.list.length) continue;
      const items = batch.list.map((stu, sIdx) => ({
        id: crypto.randomUUID(),
        si: stu.id,
        n: `${stu.firstName} ${stu.lastName}`.trim(),
        ip: !((dIdx + sIdx + bIdx) % 7 === 0),
        il: false,
        r: (dIdx + sIdx + bIdx) % 7 === 0 ? 'Medical leave' : '',
      }));
      finalOps.push(
        db.collection('attendances').updateOne(
          { orgId: orgDoc.id, divisionId: batch.div.id, dateVal: targetDate, deletedDate: null },
          {
            $setOnInsert: {
              id: crypto.randomUUID(),
              orgId: orgDoc.id,
              classId: batch.cls.id,
              divisionId: batch.div.id,
              dateVal: targetDate,
              item: items,
              createdBy: teacherUser.id,
              createdDate: new Date(`${targetDate}T04:00:00.000Z`),
              deletedDate: null,
            },
          },
          { upsert: true }
        )
      );
    }
  }

  studentDocs.sort((a, b) => String(a.uniqueId).localeCompare(String(b.uniqueId)));
  for (let i = 0; i < studentDocs.length; i++) {
    const stu = studentDocs[i];
    const hasPaidTerm1 = i < 6;
    const feeTerm = tuitionDates.map((fd, tIdx) => ({
      id: `ft-${stu.uniqueId}-${tIdx + 1}`,
      termId: fd.id,
      dueDate: fd.dueDate,
      amount: fd.amount,
      payableAmount: Number(fd.amount),
      isPaid: hasPaidTerm1 && tIdx === 0,
      isFinePaid: false,
      paidAmount: hasPaidTerm1 && tIdx === 0 ? Number(fd.amount) : 0,
    }));

    finalOps.push(
      db.collection('feecollections').updateOne(
        { orgId: orgDoc.id, studentId: stu.id, subFeeCategoryId: tuitionSub.id, deletedDate: null },
        {
          $setOnInsert: {
            id: `fc-demo-${stu.uniqueId}`,
            orgId: orgDoc.id,
            academicId: academicDoc.id,
            subFeeCategory: tuitionSub._id,
            subFeeCategoryId: tuitionSub.id,
            feeCategoryId: parentFeeByName['Tuition & Academic Fee'].id,
            feeAllocation: allocDoc._id,
            feeTerm,
            amount: tuitionSub.totalAmount,
            discount: '0',
            classId: stu.classId,
            divisionId: stu.divisionId,
            studentId: stu.id,
            student: stu._id,
            isActive: true,
            isCompleted: false,
            createdBy: adminUser.id,
            createdDate: now,
            lastUpdatedDate: now,
            deletedDate: null,
          },
        },
        { upsert: true }
      )
    );

    if (hasPaidTerm1 && tuitionDates[0]) {
      finalOps.push(
        db.collection('payments').updateOne(
          { orgId: orgDoc.id, receiptNumber: `TUI-100${i + 1}`, deletedDate: null },
          {
            $setOnInsert: {
              id: `pay-demo-00${i + 1}`,
              orgId: orgDoc.id,
              academicId: academicDoc.id,
              reference: 'FEE_PAYMENT',
              linkedStudent: stu._id,
              feeDateId: tuitionDates[0].id,
              feeDate: tuitionDates[0]._id,
              subFeeCategoryId: tuitionSub.id,
              feeCategoryId: parentFeeByName['Tuition & Academic Fee'].id,
              subFeeCategory: tuitionSub._id,
              paymentType: i % 2 === 0 ? 'cash' : 'upi',
              type: i % 2 === 0 ? 'cash' : 'upi',
              amount: '4500',
              fine: '0',
              discount: '0',
              receiptNumber: `TUI-100${i + 1}`,
              paymentDate: new Date(now.getTime() - (6 - i) * 86400000),
              note: `Term 1 Tuition Fee received for ${stu.firstName} ${stu.lastName}`,
              isCancelled: false,
              createdBy: adminUser.id,
              createdDate: new Date(now.getTime() - (6 - i) * 86400000),
              deletedDate: null,
            },
          },
          { upsert: true }
        )
      );
    }
  }

  await Promise.all(finalOps);
  console.log('[seedDemoData] Comprehensive demo data verified for organization shortCode: "local"');
}

module.exports = { seedDemoData };
