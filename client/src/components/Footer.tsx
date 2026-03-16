import React from 'react';

const Footer = () => (
  <footer className="w-full bg-gray-900 text-gray-300 py-6 px-4 text-center border-t border-gray-800">
    <span className="text-sm">&copy; {new Date().getFullYear()} WebBuilder. All rights reserved.</span>
  </footer>
);

export default Footer;