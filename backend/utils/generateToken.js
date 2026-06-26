import jwt from 'jsonwebtoken';

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'projectnest_jwt_secret_key_2026_xyz',
    { expiresIn: '30d' }
  );
};

export default generateToken;
