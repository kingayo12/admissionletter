import React, { Fragment, useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import {
  Home,
  UserPlus,
  TentTree,
  Clock,
  Cog,
  LogOut,
  Moon,
  Sun,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
} from "lucide-react";
import { Menu, Transition } from "@headlessui/react";

const Layout: React.FC = () => {
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: Home },
    { name: "New Admission", href: "/admission", icon: UserPlus },
    { name: "Records", href: "/records", icon: TentTree },
    { name: "History", href: "/history", icon: Clock },
    { name: "Settings", href: "/settings", icon: Cog },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <div className={`min-h-screen flex bg-gray-50 dark:bg-gray-900 transition-colors duration-300`}>
      {/* ========================= SIDEBAR ========================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col backdrop-blur-md shadow-xl transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        } bg-white/80 dark:bg-gray-800/70 border-r border-gray-200/40 dark:border-gray-700/40`}
      >
        {/* Logo + Collapse Toggle */}
        <div className='flex items-center justify-between h-16 px-6 border-b border-gray-200/40 dark:border-gray-700/40 relative'>
          <div className='flex items-center gap-2'>
            <GraduationCap className='h-7 w-7 text-blue-600 dark:text-blue-400' />
            {!collapsed && (
              <span className='text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent'>
                SchoolAdmin
              </span>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className='absolute -right-3 top-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full p-1 shadow-md hover:scale-105 transition'
          >
            {collapsed ? <ChevronRight className='h-4 w-4' /> : <ChevronLeft className='h-4 w-4' />}
          </button>
        </div>

        {/* Navigation */}
        <nav className='mt-8 px-3 flex-1 overflow-y-auto space-y-1'>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <div key={item.name} className='relative group'>
                <Link
                  to={item.href}
                  className={`flex items-center ${
                    collapsed ? "justify-center" : "px-4"
                  } py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-gray-100/80 dark:text-gray-300 dark:hover:bg-gray-700/60"
                  }`}
                >
                  <item.icon className='h-5 w-5' />
                  {!collapsed && <span className='ml-3'>{item.name}</span>}
                </Link>

                {collapsed && (
                  <span
                    className='absolute left-full ml-3 px-3 py-1.5 text-sm rounded-md bg-gray-900/90 text-white opacity-0 group-hover:opacity-100 whitespace-nowrap shadow-xl transition-all duration-200 pointer-events-none'
                    style={{ top: "50%", transform: "translateY(-50%)" }}
                  >
                    {item.name}
                  </span>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* ========================= MAIN CONTENT ========================= */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          collapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* ========================= TOP NAVBAR ========================= */}
        <header
          className={`fixed top-0 right-0 z-30 backdrop-blur-md bg-white/80 dark:bg-gray-800/70 border-b border-gray-200/40 dark:border-gray-700/40 shadow-sm transition-all duration-300 ${
            collapsed ? "left-20" : "left-64"
          }`}
        >
          <div className='flex items-center justify-between h-16 px-6'>
            {/* Left side - Title & Search */}
            <div className='flex items-center gap-4'>
              <h1 className='text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent'>
                Admission Dashboard
              </h1>

              {/* Search Input */}
              <div className='hidden md:flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg px-3 py-1.5'>
                <Search className='h-4 w-4 text-gray-400 mr-2' />
                <input
                  type='text'
                  placeholder='Search...'
                  className='bg-transparent focus:outline-none text-sm text-gray-800 dark:text-gray-200'
                />
              </div>
            </div>

            {/* Right side - Theme, Bell, Profile */}
            <div className='flex items-center gap-4'>
              <button
                onClick={toggleTheme}
                className='p-2 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition'
              >
                {isDark ? (
                  <Sun className='h-5 w-5 text-yellow-400' />
                ) : (
                  <Moon className='h-5 w-5 text-gray-600' />
                )}
              </button>

              <button className='p-2 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition relative'>
                <Bell className='h-5 w-5 text-gray-600 dark:text-gray-300' />
                <span className='absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full'></span>
              </button>

              {/* User Dropdown */}
              <Menu as='div' className='relative'>
                <Menu.Button className='flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition'>
                  <div className='h-8 w-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center text-white font-semibold shadow'>
                    {user?.user_metadata?.full_name?.[0] || user?.email?.[0]?.toUpperCase()}
                  </div>
                  <div className='hidden sm:block text-left'>
                    <p className='text-sm font-medium text-gray-900 dark:text-white'>
                      {user?.user_metadata?.full_name || "User"}
                    </p>
                    <p className='text-xs text-gray-500 dark:text-gray-400'>{user?.email}</p>
                  </div>
                </Menu.Button>

                <Transition
                  as={Fragment}
                  enter='transition ease-out duration-100'
                  enterFrom='transform opacity-0 scale-95'
                  enterTo='transform opacity-100 scale-100'
                  leave='transition ease-in duration-75'
                  leaveFrom='transform opacity-100 scale-100'
                  leaveTo='transform opacity-0 scale-95'
                >
                  <Menu.Items className='absolute right-0 mt-2 w-48 bg-white/95 dark:bg-gray-800/90 rounded-lg shadow-lg border border-gray-200/40 dark:border-gray-700/40 py-1 backdrop-blur-md'>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleSignOut}
                          className={`flex w-full items-center px-4 py-2 text-sm rounded-md ${
                            active
                              ? "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                              : "text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          <LogOut className='mr-3 h-4 w-4' />
                          Sign out
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>
        </header>

        {/* ========================= PAGE BODY ========================= */}
        <main className='flex-1 pt-20 px-4 sm:px-6 lg:px-8'>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
