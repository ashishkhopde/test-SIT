import crypto from "crypto";

const key = process.env.TOKEN_ENCRYPTION_KEY;

if (!key) {
  throw new Error("TOKEN_ENCRYPTION_KEY is missing in .env file");
}

if (!/^[0-9a-fA-F]{64}$/.test(key)) {
  throw new Error("TOKEN_ENCRYPTION_KEY must be a 64-character hex string");
}

const ENCRYPTION_KEY = Buffer.from(key, "hex");

export const encryptToken = (text) => {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    ENCRYPTION_KEY,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
};

export const decryptToken = (encryptedData) => {
  const [ivHex, authTagHex, encryptedHex] = encryptedData.split(":");

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    ENCRYPTION_KEY,
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
};