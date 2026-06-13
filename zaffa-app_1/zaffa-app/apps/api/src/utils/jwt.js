import jwt from 'jsonwebtoken';
const SECRET = process.env.JWT_SECRET || 'dev-secret';
export const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, email: user.email }, SECRET, { expiresIn: '30d' });
export const verifyToken = (token) => jwt.verify(token, SECRET);
