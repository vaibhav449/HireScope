import React from 'react';
const Footer = () => {
    return (
        <footer className="bg-gray-800 text-white pt-10 pb-6">
            <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8">
                <div className="mb-5">
                    <h3 className="text-xl font-bold mb-4 text-teal-400">About Us</h3>
                    <p className="text-gray-300 text-sm">We are dedicated to providing the best service to our customers.</p>
                </div>
                
                                    <div className="mb-5">
                    <h3 className="text-xl font-bold mb-4 text-teal-400">Quick Links</h3>
                    <ul>
                        <li className="mb-2"><a href="/" className="text-gray-300 hover:text-teal-400 transition duration-300">Home</a></li>
                        <li className="mb-2"><a href="/services" className="text-gray-300 hover:text-teal-400 transition duration-300">Services</a></li>
                        <li className="mb-2"><a href="/contact" className="text-gray-300 hover:text-teal-400 transition duration-300">Contact</a></li>
                    </ul>
                </div>
                
                <div className="mb-5">
                    <h3 className="text-xl font-bold mb-4 text-teal-400">Contact</h3>
                    <p className="text-gray-300 text-sm mb-2">
                        <span className="font-semibold">Email:</span> info@example.com
                    </p>
                    <p className="text-gray-300 text-sm">
                        <span className="font-semibold">Phone:</span> (123) 456-7890
                    </p>
                </div>
            </div>
            
            <div className="border-t border-gray-700 mt-8 pt-6 text-center">
                <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} Your Company Name. All Rights Reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;