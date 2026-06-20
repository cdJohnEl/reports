import { Member, MonthlyDues, MemberWithDues } from './types'
import { getFirestore, MEMBERS_COLLECTION, DUES_COLLECTION } from './firebase'
import { FieldValue } from 'firebase-admin/firestore'

const db = {
  collection(collectionPath: string) {
    return getFirestore().collection(collectionPath)
  },
  batch() {
    return getFirestore().batch()
  }
}

// Default data for initialization (only used if Firestore is empty)
const defaultMembers: Member[] = [
  { id: '1', name: 'John Smith', serialNumber: 'SN-001', createdAt: new Date('2024-01-15') },
  { id: '2', name: 'Jane Doe', serialNumber: 'SN-002', createdAt: new Date('2024-02-20') },
  { id: '3', name: 'Robert Johnson', serialNumber: 'SN-003', createdAt: new Date('2024-03-10') },
  { id: '4', name: 'Maria Garcia', serialNumber: 'SN-004', createdAt: new Date('2024-04-05') },
  { id: '5', name: 'David Wilson', serialNumber: 'SN-005', createdAt: new Date('2024-05-12') },
]

const defaultDues: MonthlyDues[] = [
  {
    id: '1',
    memberId: '1',
    year: 2024,
    january: true, february: true, march: true, april: true,
    may: true, june: true, july: false, august: false,
    september: false, october: false, november: false, december: false,
    updatedAt: new Date('2024-06-15')
  },
  {
    id: '2',
    memberId: '2',
    year: 2024,
    january: true, february: true, march: true, april: true,
    may: false, june: false, july: false, august: false,
    september: false, october: false, november: false, december: false,
    updatedAt: new Date('2024-04-20')
  },
  {
    id: '3',
    memberId: '3',
    year: 2024,
    january: true, february: true, march: false, april: false,
    may: false, june: false, july: false, august: false,
    september: false, october: false, november: false, december: false,
    updatedAt: new Date('2024-03-10')
  },
]

let isInitialized = false

async function initializeData() {
  if (isInitialized) return
  isInitialized = true

  try {
    // Check if members collection exists and has data
    const membersSnapshot = await db.collection(MEMBERS_COLLECTION).limit(1).get()

    if (membersSnapshot.empty) {
      // Initialize with default data
      console.log('Initializing Firestore with default data...')
      const batch = db.batch()

      // Add default members
      for (const member of defaultMembers) {
        const docRef = db.collection(MEMBERS_COLLECTION).doc(member.id)
        batch.set(docRef, {
          name: member.name,
          serialNumber: member.serialNumber,
          createdAt: member.createdAt
        })
      }

      // Add default dues
      for (const dues of defaultDues) {
        const docRef = db.collection(DUES_COLLECTION).doc(dues.id)
        const { memberId, year, updatedAt, ...monthData } = dues
        batch.set(docRef, {
          memberId,
          year,
          updatedAt,
          january: dues.january,
          february: dues.february,
          march: dues.march,
          april: dues.april,
          may: dues.may,
          june: dues.june,
          july: dues.july,
          august: dues.august,
          september: dues.september,
          october: dues.october,
          november: dues.november,
          december: dues.december
        })
      }

      await batch.commit()
      console.log('Firestore initialized with default data')
    }
  } catch (error) {
    console.error('Error initializing Firestore data:', error)
  }
}

// Member CRUD operations
export async function getMembers(): Promise<Member[]> {
  await initializeData()
  try {
    const snapshot = await db.collection(MEMBERS_COLLECTION).orderBy('name').get()
    return snapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: doc.id,
        name: data?.name || '',
        serialNumber: data?.serialNumber || '',
        createdAt: data?.createdAt?.toDate?.() || data?.createdAt || new Date()
      } as Member
    })
  } catch (error) {
    console.error('Error getting members:', error)
    return []
  }
}

export async function getMemberById(id: string): Promise<Member | undefined> {
  await initializeData()
  try {
    const doc = await db.collection(MEMBERS_COLLECTION).doc(id).get()
    if (!doc.exists) return undefined
    const data = doc.data()
    if (!data) return undefined
    return {
      id: doc.id,
      name: data.name,
      serialNumber: data.serialNumber,
      createdAt: data.createdAt?.toDate?.() || data.createdAt || new Date()
    } as Member
  } catch (error) {
    console.error('Error getting member by id:', error)
    return undefined
  }
}

export async function createMember(name: string): Promise<Member> {
  await initializeData()
  try {
    // Get the current count of members to generate sequential serial number
    const countSnapshot = await db.collection(MEMBERS_COLLECTION).count().get()
    const nextSerialNumber = (countSnapshot.data().count || 0) + 1

    const docRef = db.collection(MEMBERS_COLLECTION).doc()
    const member: Member = {
      id: docRef.id,
      name: name.trim(),
      serialNumber: nextSerialNumber.toString(),
      createdAt: new Date()
    }
    await docRef.set({
      name: member.name,
      serialNumber: member.serialNumber,
      createdAt: member.createdAt
    })
    return member
  } catch (error) {
    console.error('Error creating member:', error)
    throw error
  }
}

export async function updateMember(id: string, name: string): Promise<Member | null> {
  await initializeData()
  try {
    const docRef = db.collection(MEMBERS_COLLECTION).doc(id)
    const doc = await docRef.get()

    if (!doc.exists) return null

    await docRef.update({
      name: name.trim()
    })

    const data = doc.data()
    return {
      id,
      name: name.trim(),
      serialNumber: data?.serialNumber || '',
      createdAt: data?.createdAt?.toDate?.() || data?.createdAt || new Date()
    } as Member
  } catch (error) {
    console.error('Error updating member:', error)
    throw error
  }
}

export async function deleteMember(id: string): Promise<boolean> {
  await initializeData()
  try {
    // Delete member
    const memberRef = db.collection(MEMBERS_COLLECTION).doc(id)
    const doc = await memberRef.get()

    if (!doc.exists) return false

    // Delete associated dues
    const duesQuery = await db.collection(DUES_COLLECTION).where('memberId', '==', id).get()
    const batch = db.batch()
    batch.delete(memberRef)

    duesQuery.docs.forEach(duesDoc => {
      batch.delete(duesDoc.ref)
    })

    await batch.commit()
    return true
  } catch (error) {
    console.error('Error deleting member:', error)
    return false
  }
}

// Monthly Dues CRUD operations
export async function getMonthlyDues(memberId?: string, year?: number): Promise<MonthlyDues[]> {
  await initializeData()
  try {
    let query = db.collection(DUES_COLLECTION) as any

    if (memberId) {
      query = query.where('memberId', '==', memberId)
    }
    if (year) {
      query = query.where('year', '==', year)
    }

    const snapshot = await query.orderBy('year', 'desc').get()
    return snapshot.docs.map((doc: any) => {
      const data = doc.data()
      return {
        id: doc.id,
        memberId: data?.memberId || '',
        year: data?.year || 0,
        january: data?.january || false,
        february: data?.february || false,
        march: data?.march || false,
        april: data?.april || false,
        may: data?.may || false,
        june: data?.june || false,
        july: data?.july || false,
        august: data?.august || false,
        september: data?.september || false,
        october: data?.october || false,
        november: data?.november || false,
        december: data?.december || false,
        updatedAt: data?.updatedAt?.toDate?.() || data?.updatedAt || new Date()
      } as MonthlyDues
    })
  } catch (error) {
    console.error('Error getting monthly dues:', error)
    return []
  }
}

export async function getMemberDuesForYear(memberId: string, year: number): Promise<MonthlyDues | null> {
  await initializeData()
  try {
    const snapshot = await db.collection(DUES_COLLECTION)
      .where('memberId', '==', memberId)
      .where('year', '==', year)
      .limit(1)
      .get()

    if (snapshot.empty) return null
    const doc = snapshot.docs[0]
    const data = doc.data()
    if (!data) return null
    return {
      id: doc.id,
      memberId: data.memberId,
      year: data.year,
      january: data.january || false,
      february: data.february || false,
      march: data.march || false,
      april: data.april || false,
      may: data.may || false,
      june: data.june || false,
      july: data.july || false,
      august: data.august || false,
      september: data.september || false,
      october: data.october || false,
      november: data.november || false,
      december: data.december || false,
      updatedAt: data.updatedAt?.toDate?.() || data.updatedAt || new Date()
    } as MonthlyDues
  } catch (error) {
    console.error('Error getting member dues for year:', error)
    return null
  }
}

export async function getMembersWithDues(year?: number): Promise<MemberWithDues[]> {
  await initializeData()
  try {
    const allMembers = await getMembers()

    // Get all dues for the specified year (or all years if not specified)
    let duesQuery = db.collection(DUES_COLLECTION) as any
    if (year) {
      duesQuery = duesQuery.where('year', '==', year)
    }
    const duesSnapshot = await duesQuery.get()
    const allDues: MonthlyDues[] = duesSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    } as MonthlyDues))

    return allMembers.map(member => ({
      ...member,
      dues: allDues.filter(d => d.memberId === member.id)
    }))
  } catch (error) {
    console.error('Error getting members with dues:', error)
    return []
  }
}

export async function createOrUpdateDues(
  memberId: string,
  year: number,
  months: Partial<Record<string, boolean>>
): Promise<MonthlyDues> {
  await initializeData()
  try {
    // Check if dues record exists
    const snapshot = await db.collection(DUES_COLLECTION)
      .where('memberId', '==', memberId)
      .where('year', '==', year)
      .limit(1)
      .get()

    const allMonths = {
      january: false, february: false, march: false, april: false,
      may: false, june: false, july: false, august: false,
      september: false, october: false, november: false, december: false
    }

    if (!snapshot.empty) {
      // Update existing record
      const doc = snapshot.docs[0]
      const existingData = doc.data()

      // Merge existing data with new months
      const updateData = {
        ...months,
        updatedAt: new Date()
      }

      await doc.ref.update(updateData)

      return {
        id: doc.id,
        memberId,
        year,
        ...allMonths,
        ...existingData,
        ...updateData
      } as MonthlyDues
    }

    // Create new record
    const docRef = db.collection(DUES_COLLECTION).doc()
    const newDues: MonthlyDues = {
      id: docRef.id,
      memberId,
      year,
      ...allMonths,
      ...months,
      updatedAt: new Date()
    }

    await docRef.set(newDues)
    return newDues
  } catch (error) {
    console.error('Error creating/updating dues:', error)
    throw error
  }
}

export async function deleteDues(id: string): Promise<boolean> {
  await initializeData()
  try {
    const docRef = db.collection(DUES_COLLECTION).doc(id)
    const doc = await docRef.get()

    if (!doc.exists) return false

    await docRef.delete()
    return true
  } catch (error) {
    console.error('Error deleting dues:', error)
    return false
  }
}

export async function getAvailableYears(): Promise<number[]> {
  await initializeData()
  try {
    const snapshot = await db.collection(DUES_COLLECTION)
      .select('year')
      .get()

    const years = new Set<number>()
    snapshot.docs.forEach(doc => {
      const data = doc.data()
      const year = data?.year
      if (typeof year === 'number') {
        years.add(year)
      }
    })

    return Array.from(years).sort((a, b) => b - a)
  } catch (error) {
    console.error('Error getting available years:', error)
    return []
  }
}

export async function searchMembers(query: string): Promise<Member[]> {
  const allMembers = await getMembers()
  if (!query.trim()) return allMembers
  const lowerQuery = query.toLowerCase()
  return allMembers.filter(m =>
    m.name.toLowerCase().includes(lowerQuery) ||
    m.serialNumber.toLowerCase().includes(lowerQuery)
  )
}
