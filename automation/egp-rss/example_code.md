```code
import http from 'http';
import xml2js from 'xml2js';
import iconv from 'iconv-lite';

export interface Item {
  title?: string;
  link?: string;
  pubDate?: string;
  description?: string;
  announceType?: string;
  deptId?: string;
  [key: string]: any;
}

interface ParsedData {
  rss?: {
    channel?: Array<{
      item?: Item[];
    }>;
  };
}

const parser = new xml2js.Parser();

/**
 * ดึงข้อมูล XML จาก e-GP พร้อม Decode ด้วย Encoding Windows-874 (TIS-620)
 */
async function fetchData(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    http.get(url, (response) => {
      const chunks: Uint8Array[] = [];

      response.on('data', (chunk: Uint8Array) => {
        chunks.push(chunk);
      });

      response.on('end', () => {
        const buffer = Buffer.concat(chunks);
        // e-GP RSS ส่งข้อมูลแบบ Windows-874 / TIS-620
        const decodedContent = iconv.decode(buffer, 'win874');
        resolve(decodedContent);
      });

      response.on('error', reject);
    }).on('error', reject);
  });
}

/**
 * แปลงข้อมูล XML สู่ Array ของ Item
 */
async function parseData(xmlContent: string, announceType: string, deptId: string): Promise<Item[]> {
  try {
    const parsedData: ParsedData = await parser.parseStringPromise(xmlContent);
    const items = parsedData?.rss?.channel?.[0]?.item || [];

    return items.map((item) => {
      const listData: Item = {};

      for (const [key, value] of Object.entries(item)) {
        if (key !== 'guid') {
          // xml2js จะแปลง element เป็น Array จึงดึงค่า index 0
          listData[key] = Array.isArray(value) ? value[0] : value;
        }
      }

      listData['announceType'] = announceType;
      listData['deptId'] = deptId;
      return listData;
    });
  } catch (error) {
    console.error(`Error parsing XML for deptId: ${deptId}, announceType: ${announceType}`, error);
    return [];
  }
}

/**
 * ฟังก์ชันหลักในการดึงข้อมูล RSS e-GP ตามรายชื่อ deptId ที่ระบุ
 */
export async function fetchEgpRss(deptIds: string[]): Promise<Item[]> {
  // รหัสประเภทประกาศ e-GP 9 ประเภทหลัก
  const announceTypes = ['W0', 'W2', 'B0', 'D0', 'D1', 'D2', 'P0', 'W1', '15'];
  const baseUrl = 'http://process3.gprocurement.go.th/EPROCRssFeedWeb/egpannouncerss.xml';

  const validDeptIds = deptIds.filter(Boolean);

  // สร้างรายการ HTTP Task ทั้งหมด
  const tasks = validDeptIds.flatMap((deptId) =>
    announceTypes.map(async (announceType) => {
      const url = `${baseUrl}?deptId=${deptId}&anounceType=${announceType}`;
      try {
        const xmlResponse = await fetchData(url);
        return await parseData(xmlResponse, announceType, deptId);
      } catch (error) {
        console.error(`Failed to fetch for deptId: ${deptId}, announceType: ${announceType}`);
        return [];
      }
    })
  );

  // ดำเนินการดึงข้อมูลพร้อมกัน และรวบรวมผลลัพธ์
  const results = await Promise.all(tasks);
  return results.flat();
}
```