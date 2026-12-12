// src/components/layout/Header.tsx
import { asset } from "@/lib/env";
import { LogInIcon, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import AvatarMenu from "./AvatarMenu";
import SoundToggle from "../SoundToggle";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

interface HeaderProps {
  isLanding?: boolean;
}

export default function Header({ isLanding = false }: HeaderProps) {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      className={clsx(
        "relative flex px-4 sm:px-6 md:px-12 py-4 md:py-6 items-center",
        { "shadow bg-primary": !isLanding }
      )}
    >
      <Link
        to="/"
        className="mr-auto group"
        onClick={() => setMobileMenuOpen(false)}
      >
        <div className="relative w-24 h-8 sm:w-36 sm:h-12 group-hover:animate-wiggle">
          <img
            src={asset(asset("/assets/logo_stemxplorer_white.png"))}
            alt="STEMXPLORER Logo"
            className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300 group-hover:opacity-0"
          />
          <img
            src={asset(asset("/assets/logo_stemxplorer_black.png"))}
            alt="STEMXPLORER Logo Black"
            className="absolute inset-0 w-full h-full object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        </div>
      </Link>

      {/* Desktop nav — hidden on small screens */}
      <div className="hidden md:flex ml-auto items-center gap-4">
        <SoundToggle />
        <Link to="/modules" className="header-item">
          Modules
        </Link>

        {user && (
          <Link to="/game/create" className="header-item">
            Play with Friends
          </Link>
        )}

        {!user ? (
          <Link to="/login">
            <button className="header-item flex gap-2 items-center">
              Login
              <LogInIcon className="w-4 h-4" />
            </button>
          </Link>
        ) : (
          <AvatarMenu />
        )}
      </div>

      {/* Mobile: avatar/login + hamburger toggle */}
      <div className="flex md:hidden items-center gap-1 ml-auto">
        <SoundToggle />
        {user ? (
          <AvatarMenu />
        ) : (
          <Link to="/login">
            <button className="header-item flex gap-1.5 items-center text-sm px-3 py-1.5">
              Login
              <LogInIcon className="w-4 h-4" />
            </button>
          </Link>
        )}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 text-white"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 md:hidden bg-primary shadow-lg flex flex-col p-4 gap-1 z-50 animate-page-in">
          <Link
            to="/modules"
            className="header-item py-3"
            onClick={() => setMobileMenuOpen(false)}
          >
            Modules
          </Link>
          {user && (
            <Link
              to="/game/create"
              className="header-item py-3"
              onClick={() => setMobileMenuOpen(false)}
            >
              Play with Friends
            </Link>
          )}
        </div>
      )}
    </div>
  );
}