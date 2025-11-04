import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Navbar = () => {
  const navItems = ['HOME', 'PLAYGROUND', 'API', 'PRICING'];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#ffffff1a]">
      <div className="navbar-cont flex items-center justify-between px-12 py-6">
        {/* Logo - Made clickable */}
        <Link to="/" className="nav-logo flex items-center space-x-3 cursor-pointer">
          <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
            <img 
              src="/images/marsNavbar.png" 
              alt="MARS AI Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <span className="logo-text text-[1.5rem] font-bold text-white tracking-wider">MARS AI</span>
        </Link>

        {/* Navigation Items */}
        <div className="flex items-center gap-10">
          {navItems.map((item) => (
            <motion.div
              key={item}
              // whileHover={{ scale: 1.05 }}
              // transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <Link
                to={item === 'HOME' ? '/' : `/${item.toLowerCase()}`}
                className="text-[#ffffffb6] hover:text-[#fff] transition-colors duration-200 font-medium tracking-wide text-base px-4 py-2"
              >
                {item}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;