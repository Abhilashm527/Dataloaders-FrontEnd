// // src/components/Signup.jsx
// import React, { useState } from 'react';
// import { Input, Button, Typography, Space, Radio, message, Tag, Card } from 'antd';
// import { EyeInvisibleOutlined, EyeOutlined, PlusOutlined, CloseOutlined, ArrowLeftOutlined } from '@ant-design/icons';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from './context/AuthContext';

// const { Title, Text } = Typography;

// export default function Signup() {
//   const navigate = useNavigate();
//   const { signup } = useAuth();

//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     spaceType: 'personal',
//     companyName: ''
//   });

//   const [inviteEmails, setInviteEmails] = useState([]);
//   const [currentEmail, setCurrentEmail] = useState('');

//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [errors, setErrors] = useState({});

//   const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

//   const validate = () => {
//     const newErrors = {};

//     if (!formData.name) {
//       newErrors.name = 'Please enter your name';
//     } else if (formData.name.length < 2) {
//       newErrors.name = 'Name must be at least 2 characters';
//     }

//     if (!formData.email) {
//       newErrors.email = 'Please enter your email';
//     } else if (!validateEmail(formData.email)) {
//       newErrors.email = 'Please enter a valid email';
//     }

//     if (!formData.password) {
//       newErrors.password = 'Please enter your password';
//     } else if (formData.password.length < 8) {
//       newErrors.password = 'Password must be at least 8 characters';
//     }

//     if (!formData.confirmPassword) {
//       newErrors.confirmPassword = 'Please confirm your password';
//     } else if (formData.password !== formData.confirmPassword) {
//       newErrors.confirmPassword = 'Passwords do not match';
//     }

//     if (formData.spaceType === 'shared' && !formData.companyName) {
//       newErrors.companyName = 'Company name is required for shared workspace';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleAddEmail = () => {
//     const trimmedEmail = currentEmail.trim();

//     if (!trimmedEmail) {
//       message.warning('Please enter an email address');
//       return;
//     }

//     if (!validateEmail(trimmedEmail)) {
//       message.error('Please enter a valid email address');
//       return;
//     }

//     if (trimmedEmail.toLowerCase() === formData.email.toLowerCase()) {
//       message.error('You cannot invite yourself');
//       return;
//     }

//     if (inviteEmails.some(email => email.toLowerCase() === trimmedEmail.toLowerCase())) {
//       message.warning('This email is already in the invitation list');
//       return;
//     }

//     setInviteEmails([...inviteEmails, trimmedEmail]);
//     setCurrentEmail('');
//     message.success('Email added to invitation list');
//   };

//   const handleRemoveEmail = (emailToRemove) => {
//     setInviteEmails(inviteEmails.filter(email => email !== emailToRemove));
//     message.info('Email removed from invitation list');
//   };

//   const handleSubmit = async () => {
//     if (!validate()) return;

//     setLoading(true);

//     const signupData = {
//       name: formData.name,
//       email: formData.email,
//       password: formData.password,
//       spaceType: formData.spaceType,
//       ...(formData.spaceType === 'shared' && { 
//         companyName: formData.companyName,
//         inviteEmails: inviteEmails
//       })
//     };

//     console.log('Signup data:', signupData);

//     const result = await signup(signupData);
//     setLoading(false);

//     if (result.success) {
//       if (inviteEmails.length > 0) {
//         message.success(`Account created! Invitations sent to ${inviteEmails.length} member(s).`);
//       } else {
//         message.success('Account created successfully!');
//       }
//       navigate('/mock-nexus');
//     } else {
//       message.error(result.error || 'Signup failed');
//     }
//   };

//   const handleChange = (field, value) => {
//     setFormData({ ...formData, [field]: value });
//     setErrors({ ...errors, [field]: '' });
    
//     if (field === 'spaceType' && value === 'personal') {
//       setInviteEmails([]);
//       setCurrentEmail('');
//     }
//   };

//   const isFormValid = () => {
//     return (
//       formData.name &&
//       formData.email &&
//       formData.password &&
//       formData.confirmPassword &&
//       (formData.spaceType === 'personal' || formData.companyName)
//     );
//   };

//   return (
//     <div
//       style={{
//         minHeight: '100vh',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
//         padding: '40px 20px',
//         fontFamily: 'Inter, Arial, Helvetica, sans-serif',
//       }}
//     >
//       {/* Back to Login Button */}
//       <Button
//         icon={<ArrowLeftOutlined />}
//         onClick={() => navigate('/login')}
//         style={{
//           position: 'absolute',
//           top: 30,
//           left: 30,
//           background: 'rgba(255, 255, 255, 0.2)',
//           border: 'none',
//           color: 'white',
//           borderRadius: 8,
//           height: 40,
//           padding: '0 20px',
//           fontSize: 14,
//           fontWeight: 500,
//         }}
//       >
//         Back to Login
//       </Button>

//       {/* Centered Card */}
//       <Card
//         style={{
//           width: '100%',
//           maxWidth: 900,
//           borderRadius: 16,
//           boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
//           overflow: 'hidden',
//         }}
//         bodyStyle={{ padding: 0 }}
//       >
//         <div style={{ display: 'flex', flexDirection: 'row' }}>
//           {/* Left Side - Branding */}
//           <div
//             style={{
//               flex: '0 0 350px',
//               background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
//               padding: '60px 40px',
//               display: 'flex',
//               flexDirection: 'column',
//               justifyContent: 'center',
//               color: 'white',
//             }}
//           >
//             <Space align="center" style={{ marginBottom: 30 }}>
//               <div
//                 style={{
//                   width: 50,
//                   height: 50,
//                   background: 'white',
//                   borderRadius: '50%',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   color: '#667eea',
//                   fontWeight: 'bold',
//                   fontSize: 24,
//                 }}
//               >
//                 ⚡
//               </div>
//               <Title
//                 level={2}
//                 style={{ margin: 0, fontSize: 32, fontWeight: 600, color: 'white' }}
//               >
//                 Mock API
//               </Title>
//             </Space>

//             <Title
//               level={3}
//               style={{
//                 color: 'white',
//                 marginBottom: 20,
//                 fontSize: 28,
//                 fontWeight: 600,
//               }}
//             >
//               {formData.spaceType === 'shared' 
//                 ? 'Build Together' 
//                 : 'Your Workspace Awaits'}
//             </Title>

//             <Text
//               style={{
//                 fontSize: 16,
//                 color: 'rgba(255, 255, 255, 0.9)',
//                 lineHeight: 1.6,
//                 marginBottom: 30,
//               }}
//             >
//               {formData.spaceType === 'shared'
//                 ? 'Create a shared workspace and invite your team to collaborate on API projects together.'
//                 : 'Create your personal workspace and start building amazing APIs with powerful tools.'}
//             </Text>

//             <div style={{ marginTop: 'auto' }}>
//               <Text style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.8)' }}>
//                 Trusted by developers worldwide
//               </Text>
//             </div>
//           </div>

//           {/* Right Side - Form */}
//           <div
//             style={{
//               flex: 1,
//               padding: '60px 50px',
//               background: 'white',
//               overflowY: 'auto',
//               maxHeight: '90vh',
//             }}
//           >
//             <Title level={3} style={{ marginBottom: 10, fontSize: 26, fontWeight: 600, color: '#262626' }}>
//               Create your account
//             </Title>
//             <Text style={{ display: 'block', marginBottom: 30, color: '#8c8c8c', fontSize: 15 }}>
//               Fill in your details to get started
//             </Text>

//             {/* Name & Email Row */}
//             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
//               <div>
//                 <label style={{ display: 'block', color: '#595959', fontSize: 14, marginBottom: 8, fontWeight: 500 }}>
//                   Full Name *
//                 </label>
//                 <Input
//                   value={formData.name}
//                   onChange={(e) => handleChange('name', e.target.value)}
//                   placeholder="John Doe"
//                   status={errors.name ? 'error' : ''}
//                   style={{ borderRadius: 6, fontSize: 14, height: 40 }}
//                 />
//                 {errors.name && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.name}</Text>}
//               </div>

//               <div>
//                 <label style={{ display: 'block', color: '#595959', fontSize: 14, marginBottom: 8, fontWeight: 500 }}>
//                   Email Address *
//                 </label>
//                 <Input
//                   value={formData.email}
//                   onChange={(e) => handleChange('email', e.target.value)}
//                   placeholder="john@company.com"
//                   status={errors.email ? 'error' : ''}
//                   style={{ borderRadius: 6, fontSize: 14, height: 40 }}
//                 />
//                 {errors.email && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.email}</Text>}
//               </div>
//             </div>

//             {/* Password Row */}
//             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
//               <div>
//                 <label style={{ display: 'block', fontSize: 14, color: '#595959', marginBottom: 8, fontWeight: 500 }}>
//                   Password *
//                 </label>
//                 <Input
//                   type={showPassword ? 'text' : 'password'}
//                   value={formData.password}
//                   onChange={(e) => handleChange('password', e.target.value)}
//                   placeholder="Min 8 characters"
//                   status={errors.password ? 'error' : ''}
//                   suffix={
//                     <span
//                       onClick={() => setShowPassword(!showPassword)}
//                       style={{ cursor: 'pointer', color: '#999' }}
//                     >
//                       {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
//                     </span>
//                   }
//                   style={{ borderRadius: 6, fontSize: 14, height: 40 }}
//                 />
//                 {errors.password && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.password}</Text>}
//               </div>

//               <div>
//                 <label style={{ display: 'block', fontSize: 14, color: '#595959', marginBottom: 8, fontWeight: 500 }}>
//                   Confirm Password *
//                 </label>
//                 <Input
//                   type={showConfirmPassword ? 'text' : 'password'}
//                   value={formData.confirmPassword}
//                   onChange={(e) => handleChange('confirmPassword', e.target.value)}
//                   placeholder="Re-enter password"
//                   status={errors.confirmPassword ? 'error' : ''}
//                   suffix={
//                     <span
//                       onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                       style={{ cursor: 'pointer', color: '#999' }}
//                     >
//                       {showConfirmPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
//                     </span>
//                   }
//                   style={{ borderRadius: 6, fontSize: 14, height: 40 }}
//                 />
//                 {errors.confirmPassword && (
//                   <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.confirmPassword}</Text>
//                 )}
//               </div>
//             </div>

//             {/* Workspace Type */}
//             <div style={{ marginBottom: 20 }}>
//               <label style={{ display: 'block', fontSize: 14, color: '#595959', marginBottom: 12, fontWeight: 500 }}>
//                 Workspace Type *
//               </label>
//               <Radio.Group
//                 value={formData.spaceType}
//                 onChange={(e) => handleChange('spaceType', e.target.value)}
//                 style={{ width: '100%' }}
//               >
//                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
//                   <Radio.Button
//                     value="personal"
//                     style={{
//                       height: 80,
//                       borderRadius: 8,
//                       display: 'flex',
//                       alignItems: 'center',
//                       padding: '0 20px',
//                       border: formData.spaceType === 'personal' ? '2px solid #667eea' : '1px solid #d9d9d9',
//                       background: formData.spaceType === 'personal' ? '#f0f5ff' : 'white',
//                     }}
//                   >
//                     <div>
//                       <div style={{ fontWeight: 600, color: '#262626', fontSize: 15, marginBottom: 4 }}>
//                         Personal
//                       </div>
//                       <Text style={{ fontSize: 13, color: '#8c8c8c' }}>
//                         For individual use
//                       </Text>
//                     </div>
//                   </Radio.Button>

//                   <Radio.Button
//                     value="shared"
//                     style={{
//                       height: 80,
//                       borderRadius: 8,
//                       display: 'flex',
//                       alignItems: 'center',
//                       padding: '0 20px',
//                       border: formData.spaceType === 'shared' ? '2px solid #667eea' : '1px solid #d9d9d9',
//                       background: formData.spaceType === 'shared' ? '#f0f5ff' : 'white',
//                     }}
//                   >
//                     <div>
//                       <div style={{ fontWeight: 600, color: '#262626', fontSize: 15, marginBottom: 4 }}>
//                         Shared
//                       </div>
//                       <Text style={{ fontSize: 13, color: '#8c8c8c' }}>
//                         For team collaboration
//                       </Text>
//                     </div>
//                   </Radio.Button>
//                 </div>
//               </Radio.Group>
//             </div>

//             {/* Conditional Fields for Shared Workspace */}
//             {formData.spaceType === 'shared' && (
//               <div
//                 style={{
//                   background: '#fafafa',
//                   padding: 24,
//                   borderRadius: 8,
//                   border: '1px solid #f0f0f0',
//                   marginBottom: 20,
//                 }}
//               >
//                 {/* Company Name */}
//                 <div style={{ marginBottom: 20 }}>
//                   <label style={{ display: 'block', color: '#595959', fontSize: 14, marginBottom: 8, fontWeight: 500 }}>
//                     Company Name *
//                   </label>
//                   <Input
//                     value={formData.companyName}
//                     onChange={(e) => handleChange('companyName', e.target.value)}
//                     placeholder="Your company name"
//                     status={errors.companyName ? 'error' : ''}
//                     style={{ borderRadius: 6, fontSize: 14, height: 40 }}
//                   />
//                   {errors.companyName && (
//                     <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.companyName}</Text>
//                   )}
//                 </div>

//                 {/* Invite Team Members */}
//                 <div>
//                   <label style={{ display: 'block', color: '#595959', fontSize: 14, marginBottom: 8, fontWeight: 500 }}>
//                     Invite Team Members{' '}
//                     <Text style={{ color: '#8c8c8c', fontSize: 13, fontWeight: 400 }}>(Optional)</Text>
//                   </label>
//                   <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
//                     <Input
//                       value={currentEmail}
//                       onChange={(e) => setCurrentEmail(e.target.value)}
//                       onPressEnter={handleAddEmail}
//                       placeholder="teammate@company.com"
//                       style={{ borderRadius: 6, fontSize: 14, height: 40, flex: 1 }}
//                     />
//                     <Button
//                       icon={<PlusOutlined />}
//                       onClick={handleAddEmail}
//                       style={{
//                         borderRadius: 6,
//                         height: 40,
//                         background: '#667eea',
//                         color: 'white',
//                         border: 'none',
//                         padding: '0 20px',
//                       }}
//                     >
//                       Add
//                     </Button>
//                   </div>

//                   {/* Email Tags */}
//                   {inviteEmails.length > 0 && (
//                     <div
//                       style={{
//                         background: 'white',
//                         padding: 16,
//                         borderRadius: 6,
//                         border: '1px solid #e8e8e8',
//                         maxHeight: 140,
//                         overflowY: 'auto',
//                       }}
//                     >
//                       <Text style={{ fontSize: 13, color: '#595959', display: 'block', marginBottom: 10, fontWeight: 500 }}>
//                         {inviteEmails.length} {inviteEmails.length === 1 ? 'person' : 'people'} will be invited:
//                       </Text>
//                       <Space wrap size={[8, 8]}>
//                         {inviteEmails.map((email, index) => (
//                           <Tag
//                             key={index}
//                             closable
//                             onClose={() => handleRemoveEmail(email)}
//                             closeIcon={<CloseOutlined style={{ fontSize: 11 }} />}
//                             style={{
//                               fontSize: 13,
//                               padding: '4px 12px',
//                               background: '#e6f7ff',
//                               border: '1px solid #91d5ff',
//                               borderRadius: 4,
//                             }}
//                           >
//                             {email}
//                           </Tag>
//                         ))}
//                       </Space>
//                     </div>
//                   )}
//                   <Text style={{ fontSize: 12, color: '#8c8c8c', display: 'block', marginTop: 8 }}>
//                     💡 Invitations will be sent after you create your account
//                   </Text>
//                 </div>
//               </div>
//             )}

//             <Button
//               type="primary"
//               block
//               loading={loading}
//               onClick={handleSubmit}
//               disabled={!isFormValid()}
//               style={{
//                 height: 48,
//                 fontSize: 15,
//                 fontWeight: 500,
//                 background: isFormValid() ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e8e8e8',
//                 border: 'none',
//                 color: isFormValid() ? 'white' : '#999',
//                 borderRadius: 8,
//                 cursor: isFormValid() ? 'pointer' : 'not-allowed',
//                 marginBottom: 20,
//                 boxShadow: isFormValid() ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none',
//               }}
//             >
//               {formData.spaceType === 'shared' && inviteEmails.length > 0
//                 ? `Create Account & Invite ${inviteEmails.length}`
//                 : 'Create Account'}
//             </Button>

//             <div style={{ textAlign: 'center', paddingTop: 10 }}>
//               <Text style={{ color: '#8c8c8c', fontSize: 14 }}>
//                 Already have an account?{' '}
//                   <a
//                   onClick={() => navigate('/login')}
//                   style={{
//                     color: '#667eea',
//                     fontSize: 14,
//                     textDecoration: 'none',
//                     fontWeight: 600,
//                     cursor: 'pointer',
//                   }}
//                 >
//                   Sign in
//                 </a>
//               </Text>
//             </div>
//           </div>
//         </div>
//       </Card>
//     </div>
//   );
// }

// // src/components/Signup.jsx
// import React, { useState } from 'react';
// import { Input, Button, Typography, Space, Radio, message, Tag } from 'antd';
// import { EyeInvisibleOutlined, EyeOutlined, PlusOutlined, CloseOutlined } from '@ant-design/icons';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from './context/AuthContext';

// const { Title, Text } = Typography;

// export default function Signup() {
//   const navigate = useNavigate();
//   const { signup } = useAuth();

//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     spaceType: 'personal',
//     companyName: ''
//   });

//   const [inviteEmails, setInviteEmails] = useState([]);
//   const [currentEmail, setCurrentEmail] = useState('');

//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [errors, setErrors] = useState({});

//   const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

//   const validate = () => {
//     const newErrors = {};

//     if (!formData.name) {
//       newErrors.name = 'Please enter your name';
//     } else if (formData.name.length < 2) {
//       newErrors.name = 'Name must be at least 2 characters';
//     }

//     if (!formData.email) {
//       newErrors.email = 'Please enter your email';
//     } else if (!validateEmail(formData.email)) {
//       newErrors.email = 'Please enter a valid email';
//     }

//     if (!formData.password) {
//       newErrors.password = 'Please enter your password';
//     } else if (formData.password.length < 8) {
//       newErrors.password = 'Password must be at least 8 characters';
//     }

//     if (!formData.confirmPassword) {
//       newErrors.confirmPassword = 'Please confirm your password';
//     } else if (formData.password !== formData.confirmPassword) {
//       newErrors.confirmPassword = 'Passwords do not match';
//     }

//     if (formData.spaceType === 'shared' && !formData.companyName) {
//       newErrors.companyName = 'Company name is required for shared workspace';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleAddEmail = () => {
//     const trimmedEmail = currentEmail.trim();

//     if (!trimmedEmail) {
//       message.warning('Please enter an email address');
//       return;
//     }

//     if (!validateEmail(trimmedEmail)) {
//       message.error('Please enter a valid email address');
//       return;
//     }

//     if (trimmedEmail.toLowerCase() === formData.email.toLowerCase()) {
//       message.error('You cannot invite yourself');
//       return;
//     }

//     if (inviteEmails.some(email => email.toLowerCase() === trimmedEmail.toLowerCase())) {
//       message.warning('This email is already in the invitation list');
//       return;
//     }

//     setInviteEmails([...inviteEmails, trimmedEmail]);
//     setCurrentEmail('');
//     message.success('Email added to invitation list');
//   };

//   const handleRemoveEmail = (emailToRemove) => {
//     setInviteEmails(inviteEmails.filter(email => email !== emailToRemove));
//     message.info('Email removed from invitation list');
//   };

//   const handleSubmit = async () => {
//     if (!validate()) return;

//     setLoading(true);

//     const signupData = {
//       name: formData.name,
//       email: formData.email,
//       password: formData.password,
//       spaceType: formData.spaceType,
//       ...(formData.spaceType === 'shared' && { 
//         companyName: formData.companyName,
//         inviteEmails: inviteEmails // Send invite emails if any
//       })
//     };

//     console.log('Signup data:', signupData);

//     const result = await signup(signupData);
//     setLoading(false);

//     if (result.success) {
//       if (inviteEmails.length > 0) {
//         message.success(`Account created! Invitations sent to ${inviteEmails.length} member(s).`);
//       } else {
//         message.success('Account created successfully!');
//       }
//       navigate('/mock-nexus');
//     } else {
//       message.error(result.error || 'Signup failed');
//     }
//   };

//   const handleChange = (field, value) => {
//     setFormData({ ...formData, [field]: value });
//     setErrors({ ...errors, [field]: '' });
    
//     // Clear invites if switching to personal
//     if (field === 'spaceType' && value === 'personal') {
//       setInviteEmails([]);
//       setCurrentEmail('');
//     }
//   };

//   const isFormValid = () => {
//     return (
//       formData.name &&
//       formData.email &&
//       formData.password &&
//       formData.confirmPassword &&
//       (formData.spaceType === 'personal' || formData.companyName)
//     );
//   };

//   return (
//     <div
//       style={{
//         minHeight: '100vh',
//         display: 'flex',
//         background: '#fefefe',
//         fontFamily: 'Inter, Arial, Helvetica, sans-serif',
//       }}
//     >
//       {/* Left Section - Signup Form */}
//       <div
//         style={{
//           flex: '0 0 520px',
//           background: '#fff',
//           padding: '50px 50px',
//           display: 'flex',
//           flexDirection: 'column',
//           overflowY: 'auto',
//           maxHeight: '100vh',
//         }}
//       >
//         {/* Logo */}
//         <div style={{ marginBottom: 30 }}>
//           <Space align="center" style={{ marginBottom: 8 }}>
//             <div
//               style={{
//                 width: 40,
//                 height: 40,
//                 background: '#3574f0',
//                 borderRadius: '50%',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 color: 'white',
//                 fontWeight: 'bold',
//                 fontSize: 20,
//               }}
//             >
//               ⚡
//             </div>
//             <Title
//               level={2}
//               style={{ margin: 0, fontSize: 32, fontWeight: 600, color: 'black' }}
//             >
//               Mock API
//             </Title>
//           </Space>
//           <Text style={{ display: 'block', color: '#666', fontSize: 14, marginTop: 4 }}>
//             Simplifying Integrations, Empowering Innovation.
//           </Text>
//         </div>

//         {/* Form */}
//         <div style={{ flex: 1 }}>
//           <Title level={3} style={{ marginBottom: 8, fontSize: 28, fontWeight: 600, color: '#595959' }}>
//             Create your account
//           </Title>
//           <Text style={{ display: 'block', marginBottom: 24, color: '#666', fontSize: 14 }}>
//             Get started with Mock API today.
//           </Text>

//           {/* Name Field */}
//           <div style={{ marginBottom: 16 }}>
//             <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
//               Full Name
//             </label>
//             <Input
//               value={formData.name}
//               onChange={(e) => handleChange('name', e.target.value)}
//               placeholder="Enter your full name"
//               status={errors.name ? 'error' : ''}
//               style={{ borderRadius: 0, fontSize: 13, height: 30 }}
//             />
//             {errors.name && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.name}</Text>}
//           </div>

//           {/* Email Field */}
//           <div style={{ marginBottom: 16 }}>
//             <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
//               Email
//             </label>
//             <Input
//               value={formData.email}
//               onChange={(e) => handleChange('email', e.target.value)}
//               placeholder="Enter your email"
//               status={errors.email ? 'error' : ''}
//               style={{ borderRadius: 0, fontSize: 13, height: 30 }}
//             />
//             {errors.email && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.email}</Text>}
//           </div>

//           {/* Password Field */}
//           <div style={{ marginBottom: 16 }}>
//             <label style={{ display: 'block', fontSize: 13, color: '#595959', marginBottom: 6 }}>
//               Password
//             </label>
//             <Input
//               type={showPassword ? 'text' : 'password'}
//               value={formData.password}
//               onChange={(e) => handleChange('password', e.target.value)}
//               placeholder="Create a password (min 8 characters)"
//               status={errors.password ? 'error' : ''}
//               suffix={
//                 <span
//                   onClick={() => setShowPassword(!showPassword)}
//                   style={{ cursor: 'pointer', color: '#999' }}
//                 >
//                   {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
//                 </span>
//               }
//               style={{ borderRadius: 0, fontSize: 13, height: 30 }}
//             />
//             {errors.password && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.password}</Text>}
//           </div>

//           {/* Confirm Password Field */}
//           <div style={{ marginBottom: 16 }}>
//             <label style={{ display: 'block', fontSize: 13, color: '#595959', marginBottom: 6 }}>
//               Confirm Password
//             </label>
//             <Input
//               type={showConfirmPassword ? 'text' : 'password'}
//               value={formData.confirmPassword}
//               onChange={(e) => handleChange('confirmPassword', e.target.value)}
//               placeholder="Confirm your password"
//               status={errors.confirmPassword ? 'error' : ''}
//               suffix={
//                 <span
//                   onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                   style={{ cursor: 'pointer', color: '#999' }}
//                 >
//                   {showConfirmPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
//                 </span>
//               }
//               style={{ borderRadius: 0, fontSize: 13, height: 30 }}
//             />
//             {errors.confirmPassword && (
//               <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.confirmPassword}</Text>
//             )}
//           </div>

//           {/* Workspace Type */}
//           <div style={{ marginBottom: 16 }}>
//             <label style={{ display: 'block', fontSize: 13, color: '#595959', marginBottom: 6 }}>
//               Workspace Type
//             </label>
//             <Radio.Group
//               value={formData.spaceType}
//               onChange={(e) => handleChange('spaceType', e.target.value)}
//               style={{ width: '100%' }}
//             >
//               <Space direction="vertical" style={{ width: '100%' }} size={8}>
//                 <Radio value="personal" style={{ fontSize: 13 }}>
//                   <div>
//                     <div style={{ fontWeight: 500, color: '#262626', fontSize: 13 }}>Personal Workspace</div>
//                     <Text style={{ fontSize: 11, color: '#8c8c8c' }}>
//                       For individual use and personal projects
//                     </Text>
//                   </div>
//                 </Radio>
//                 <Radio value="shared" style={{ fontSize: 13 }}>
//                   <div>
//                     <div style={{ fontWeight: 500, color: '#262626', fontSize: 13 }}>Shared Workspace</div>
//                     <Text style={{ fontSize: 11, color: '#8c8c8c' }}>
//                       For teams and collaborative projects
//                     </Text>
//                   </div>
//                 </Radio>
//               </Space>
//             </Radio.Group>
//           </div>

//           {/* Company Name (conditional) */}
//           {formData.spaceType === 'shared' && (
//             <>
//               <div style={{ marginBottom: 16 }}>
//                 <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
//                   Company Name
//                 </label>
//                 <Input
//                   value={formData.companyName}
//                   onChange={(e) => handleChange('companyName', e.target.value)}
//                   placeholder="Enter your company name"
//                   status={errors.companyName ? 'error' : ''}
//                   style={{ borderRadius: 0, fontSize: 13, height: 30 }}
//                 />
//                 {errors.companyName && (
//                   <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.companyName}</Text>
//                 )}
//               </div>

//               {/* Invite Team Members */}
//               <div style={{ marginBottom: 20 }}>
//                 <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
//                   Invite Team Members <Text style={{ color: '#8c8c8c', fontSize: 12 }}>(Optional)</Text>
//                 </label>
//                 <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
//                   <Input
//                     value={currentEmail}
//                     onChange={(e) => setCurrentEmail(e.target.value)}
//                     onPressEnter={handleAddEmail}
//                     placeholder="Enter email address"
//                     style={{ borderRadius: 0, fontSize: 13, height: 30, flex: 1 }}
//                   />
//                   <Button
//                     icon={<PlusOutlined />}
//                     onClick={handleAddEmail}
//                     style={{
//                       borderRadius: 0,
//                       height: 30,
//                       background: '#3574f0',
//                       color: 'white',
//                       border: 'none',
//                     }}
//                   >
//                     Add
//                   </Button>
//                 </div>

//                 {/* Email Tags */}
//                 {inviteEmails.length > 0 && (
//                   <div
//                     style={{
//                       background: '#f5f5f5',
//                       padding: '10px',
//                       borderRadius: 4,
//                       maxHeight: 120,
//                       overflowY: 'auto',
//                     }}
//                   >
//                     <Text style={{ fontSize: 12, color: '#595959', display: 'block', marginBottom: 8 }}>
//                       {inviteEmails.length} member{inviteEmails.length > 1 ? 's' : ''} to be invited:
//                     </Text>
//                     <Space wrap size={[0, 8]}>
//                       {inviteEmails.map((email, index) => (
//                         <Tag
//                           key={index}
//                           closable
//                           onClose={() => handleRemoveEmail(email)}
//                           closeIcon={<CloseOutlined style={{ fontSize: 10 }} />}
//                           style={{
//                             fontSize: 12,
//                             padding: '2px 8px',
//                             background: '#e6f7ff',
//                             border: '1px solid #91d5ff',
//                             borderRadius: 2,
//                           }}
//                         >
//                           {email}
//                         </Tag>
//                       ))}
//                     </Space>
//                   </div>
//                 )}
//                 <Text style={{ fontSize: 11, color: '#8c8c8c', display: 'block', marginTop: 6 }}>
//                   Team members will receive an invitation email after signup
//                 </Text>
//               </div>
//             </>
//           )}

//           <Button
//             type="primary"
//             block
//             loading={loading}
//             onClick={handleSubmit}
//             disabled={!isFormValid()}
//             style={{
//               height: 32,
//               fontSize: 13,
//               background: isFormValid() ? '#3574f0' : '#e8e8e8',
//               border: 'none',
//               color: isFormValid() ? 'white' : '#999',
//               borderRadius: 0,
//               cursor: isFormValid() ? 'pointer' : 'not-allowed',
//               marginBottom: 20,
//             }}
//             onMouseDown={(e) => (e.currentTarget.style.outline = 'none')}
//             onFocus={(e) => (e.currentTarget.style.outline = 'none')}
//           >
//             Create Account
//             {formData.spaceType === 'shared' && inviteEmails.length > 0 && (
//               <span style={{ marginLeft: 8, fontSize: 11, opacity: 0.9 }}>
//                 & Invite {inviteEmails.length}
//               </span>
//             )}
//           </Button>

//           <div style={{ textAlign: 'center' }}>
//             <Text style={{ color: '#666', fontSize: 13 }}>Already have an account? </Text>
//               <a
//               onClick={() => navigate('/login')}
//               style={{
//                 color: '#3574f0',
//                 fontSize: 13,
//                 textDecoration: 'none',
//                 fontWeight: 500,
//                 cursor: 'pointer',
//               }}
//             >
//               Sign in
//             </a>
//           </div>
//         </div>
//       </div>

//       {/* Right Section */}
//       <div
//         style={{
//           flex: 1,
//           display: 'flex',
//           flexDirection: 'column',
//           alignItems: 'center',
//           justifyContent: 'center',
//           background: 'linear-gradient(180deg, #5B9FFF 0%, #4A7FE8 100%)',
//           color: 'white',
//           padding: '60px 80px',
//           textAlign: 'center',
//           position: 'relative',
//         }}
//       >
//         <div style={{ maxWidth: 900, width: '100%', position: 'relative', zIndex: 1 }}>
//           <div
//             style={{
//               background: 'rgba(0, 0, 0, 0.1)',
//               borderRadius: 12,
//               marginBottom: 60,
//               boxShadow: '0 30px 60px rgba(0,0,0,0.2)',
//               transform: 'perspective(1000px) rotateY(-5deg)',
//               height: 450,
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//             }}
//           >
//             <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16 }}>
//               Platform Preview
//             </Text>
//           </div>

//           <Title
//             level={1}
//             style={{
//               color: 'white',
//               marginBottom: 20,
//               fontSize: 42,
//               fontWeight: 600,
//               lineHeight: 1.2,
//             }}
//           >
//             {formData.spaceType === 'shared' 
//               ? 'Build Together, Ship Faster' 
//               : 'Your Personal API Workspace'}
//           </Title>
//           <Text
//             style={{
//               fontSize: 18,
//               color: 'rgba(255,255,255,0.95)',
//               display: 'block',
//               lineHeight: 1.6,
//             }}
//           >
//             {formData.spaceType === 'shared'
//               ? 'Invite your team, collaborate in real-time, and manage your APIs together. Mock API makes team collaboration seamless.'
//               : 'Start building better APIs with Mock API. Manage environments, test endpoints, and automate your workflow—all in one place.'}
//           </Text>

//           <div
//             style={{
//               display: 'flex',
//               gap: 8,
//               justifyContent: 'center',
//               marginTop: 40,
//             }}
//           >
//             <div
//               style={{ width: 8, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2 }}
//             ></div>
//             <div style={{ width: 32, height: 4, background: 'white', borderRadius: 2 }}></div>
//             <div
//               style={{ width: 8, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2 }}
//             ></div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }