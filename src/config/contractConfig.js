export const CONTRACT_ADDRESS = "0xCfEB869F69431e42cdB54A4F4f105C19C080A601";

export const CONTRACT_ABI = [
    {
      "inputs": [],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "studentName",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "registrationNumber",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "certificateId",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "course",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "institution",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "issueDate",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "fileHash",
          "type": "string"
        }
      ],
      "name": "registerCertificate",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "certificateId",
          "type": "string"
        }
      ],
      "name": "getCertificate",
      "outputs": [
        {
          "components": [
            {
              "internalType": "string",
              "name": "studentName",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "registrationNumber",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "certificateId",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "course",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "institution",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "issueDate",
              "type": "string"
            },
            {
              "internalType": "string",
              "name": "fileHash",
              "type": "string"
            },
            {
              "internalType": "bool",
              "name": "exists",
              "type": "bool"
            }
          ],
          "internalType": "struct CertificateRegistry.Certificate",
          "name": "",
          "type": "tuple"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "certificateId",
          "type": "string"
        }
      ],
      "name": "certificateExists",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function",
      "constant": true
    }
  ];

export const EXPECTED_CHAIN_ID = 1337;

export const RPC_URL = "http://127.0.0.1:8545";

export const NETWORK_NAME = "Ganache (local)";

export const FUNCTION_NAMES = {
  register: "registerCertificate",
  get: "getCertificate",
  exists: "certificateExists",
};

export const NOT_FOUND_PATTERN =
  /not found|does not exist|no such|not registered|invalid certificate/i;

export const REGISTERED_EVENT = {
  name: "",
  filterArgs: (certificateId) => [certificateId],
};

export function buildRegisterArgs(data) {
  return [
    data.studentName,
    data.registrationNumber,
    data.certificateId,
    data.courseName,
    data.institutionName,
    data.issueDate,
    data.fileHash,
  ];
}

export function buildGetArgs(certificateId) {
  return [certificateId];
}

const FIELDS = {
  studentName: { names: ["studentName", "name"], index: 0 },
  registrationNumber: {
    names: ["registrationNumber", "regNumber", "regNo", "studentId"],
    index: 1,
  },
  certificateId: { names: ["certificateId"], index: 2 },
  courseName: { names: ["course", "courseName", "degree"], index: 3 },
  institutionName: {
    names: ["institution", "institutionName", "issuer"],
    index: 4,
  },
  issueDate: { names: ["issueDate", "issuedOn", "date"], index: 5 },
  fileHash: {
    names: ["fileHash", "certificateHash", "docHash", "hash"],
    index: 6,
  },
  exists: { names: ["exists"], index: 7 },
};
function readField(raw, { names, index }) {
  for (const name of names) {
    try {
      const value = raw[name];
      if (value !== undefined && typeof value !== "function") return value;
    } catch {}
  }

  try {
    return raw[index];
  } catch {
    return undefined;
  }
}

function toText(value) {
  if (value === undefined || value === null) return "";
  return typeof value === "bigint" ? value.toString() : String(value);
}

function toDateText(value) {
  const text = toText(value);

  if (!text || text === "0") return "";

  if (/^\d{9,}$/.test(text)) {
    return new Date(Number(text) * 1000).toISOString().slice(0, 10);
  }

  return text;
}

export function parseCertificateRecord(raw) {
  if (raw === undefined || raw === null) return null;

  if (typeof raw === "string") {
    const onlyHash = raw.replace(/^0x/i, "").toLowerCase();
    return /^0*$/.test(onlyHash) ? null : { fileHash: onlyHash };
  }

  try {
  if (
    readField(raw, FIELDS.exists) === false ||
    readField(raw, FIELDS.exists) === "false"
  ) {
    return null;
  }
} catch {}

  const fileHash = toText(readField(raw, FIELDS.fileHash))
    .replace(/^0x/i, "")
    .toLowerCase();

  if (!fileHash || /^0+$/.test(fileHash)) return null;

  return {
    studentName: toText(readField(raw, FIELDS.studentName)),
    registrationNumber: toText(readField(raw, FIELDS.registrationNumber)),
    courseName: toText(readField(raw, FIELDS.courseName)),
    institutionName: toText(readField(raw, FIELDS.institutionName)),
    issueDate: toDateText(readField(raw, FIELDS.issueDate)),
    fileHash,
  };
}