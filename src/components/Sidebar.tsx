import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Upload, Menu } from 'lucide-react';

export default function Sidebar() {
    const [isHovered, setIsHovered] = useState(false);

    const navItems = [
        { icon: Upload, label: 'Upload', path: '/upload' }
    ];

    return (
        <div
            className={`h-screen bg-gray-900 text-white flex flex-col transition-all duration-300 ease-in-out ${isHovered ? 'w-64' : 'w-16'
                }`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="p-4 flex items-center justify-between h-16 border-b border-gray-800">
                <div className="flex items-center gap-4 overflow-hidden whitespace-nowrap">
                    <Menu className="min-w-[24px]" />
                    <span className={`transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                        AppName
                    </span>
                </div>
            </div>

            <nav className="flex-1 py-4">
                <ul className="space-y-2">
                    {navItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `flex items-center p-3 mx-2 rounded-lg transition-colors overflow-hidden whitespace-nowrap ${isActive
                                        ? 'bg-blue-600 text-white'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    }`
                                }
                            >
                                <item.icon className="min-w-[24px]" />
                                <span
                                    className={`ml-4 transition-all duration-300 ${isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                                        }`}
                                >
                                    {item.label}
                                </span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
                        DA
                    </div>
                    <span className={`text-sm transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                        User Profile
                    </span>
                </div>
            </div>
        </div>
    );
}
