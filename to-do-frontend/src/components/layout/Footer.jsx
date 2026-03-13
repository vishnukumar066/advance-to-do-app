import { Github, Twitter, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-muted/20 dark:bg-dark-muted/20 border-t border-border dark:border-dark-border mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-linear-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white font-bold">
                T
              </div>
              <span className="text-lg font-bold text-primary dark:text-dark-primary">
                TaskFlow
              </span>
            </div>
            <p className="text-sm text-muted dark:text-dark-muted">
              Simplify your workflow and collaborate seamlessly with your team.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-primary dark:text-dark-primary mb-3">
              Product
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Features
                </button>
              </li>
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Pricing
                </button>
              </li>
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Roadmap
                </button>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-primary dark:text-dark-primary mb-3 flex items-center gap-2">
              Company
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  About
                </button>
              </li>
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Blog
                </button>
              </li>
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-primary dark:text-dark-primary mb-3">
              Legal
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Privacy
                </button>
              </li>
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Terms
                </button>
              </li>
              <li>
                <button className="text-muted dark:text-dark-muted hover:text-accent dark:hover:text-dark-accent font-medium transition-colors py-1">
                  Cookies
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border dark:border-dark-border my-8"></div>

        {/* Bottom */}
        <div className="flex flex-col md:flex-row items-center justify-between">
          <p className="text-sm text-muted dark:text-dark-muted mb-4 md:mb-0">
            © 2024 TaskFlow. All rights reserved.
          </p>

          {/* Social Links */}
          <div className="flex gap-4">
            <button className="w-10 h-10 rounded-full bg-surface dark:bg-dark-surface border border-border dark:border-dark-border flex items-center justify-center text-primary dark:text-dark-primary hover:bg-accent dark:hover:bg-dark-accent hover:text-white transition-all duration-200 transform hover:scale-110">
              <Github size={18} />
            </button>
            <button className="w-10 h-10 rounded-full bg-surface dark:bg-dark-surface border border-border dark:border-dark-border flex items-center justify-center text-primary dark:text-dark-primary hover:bg-accent dark:hover:bg-dark-accent hover:text-white transition-all duration-200 transform hover:scale-110">
              <Twitter size={18} />
            </button>
            <button className="w-10 h-10 rounded-full bg-surface dark:bg-dark-surface border border-border dark:border-dark-border flex items-center justify-center text-primary dark:text-dark-primary hover:bg-accent dark:hover:bg-dark-accent hover:text-white transition-all duration-200 transform hover:scale-110">
              <Linkedin size={18} />
            </button>
            <button className="w-10 h-10 rounded-full bg-surface dark:bg-dark-surface border border-border dark:border-dark-border flex items-center justify-center text-primary dark:text-dark-primary hover:bg-accent dark:hover:bg-dark-accent hover:text-white transition-all duration-200 transform hover:scale-110">
              <Mail size={18} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
