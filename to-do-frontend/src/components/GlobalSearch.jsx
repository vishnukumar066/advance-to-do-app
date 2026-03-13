import { useState, useEffect, useRef } from "react";
import { Search, X, Loader } from "lucide-react";
import { useClickAway } from "react-use";
import toast from "react-hot-toast";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useClickAway(containerRef, () => {
    if (isOpen) setIsOpen(false);
  });

  useEffect(() => {
    const searchTimeoutId = setTimeout(async () => {
      if (query.trim() === "") {
        setResults(null);
        return;
      }

      try {
        setIsLoading(true);
        // TODO: Replace with actual API call to global search endpoint
        // For now, we'll demonstrate the structure
        const mockResults = {
          tasks: [
            {
              id: 1,
              title: "Fix homepage layout",
              board: "Frontend",
              priority: "high",
            },
            {
              id: 2,
              title: "Update API documentation",
              board: "Documentation",
              priority: "medium",
            },
          ],
          boards: [
            {
              id: 1,
              name: "Backend API Tasks",
              workspace: "Main Project",
              taskCount: 12,
            },
            {
              id: 2,
              name: "Design Review",
              workspace: "Main Project",
              taskCount: 5,
            },
          ],
          members: [
            {
              id: 1,
              name: "John Doe",
              email: "john@example.com",
              role: "admin",
            },
            {
              id: 2,
              name: "Jane Smith",
              email: "jane@example.com",
              role: "member",
            },
          ],
        };

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 300));
        setResults(mockResults);
      } catch (error) {
        toast.error("Search failed");
      } finally {
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(searchTimeoutId);
  }, [query]);

  const handleSelect = (type, item) => {
    setQuery("");
    setIsOpen(false);
    // TODO: Navigate to selected item based on type
    toast.success(`Navigating to ${item.title || item.name}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setQuery("");
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted dark:text-dark-muted">
          <Search size={18} />
        </search>
        <input
          ref={inputRef}
          type="text"
          placeholder="⌘ + K to search..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="w-full pl-10 pr-4 py-2 bg-muted dark:bg-dark-muted border border-border dark:border-dark-border rounded-lg text-primary dark:text-dark-primary placeholder:text-muted dark:placeholder:text-dark-muted focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent text-sm"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted hover:text-primary dark:text-dark-muted dark:hover:text-dark-primary"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {isOpen && (query || results) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface dark:bg-dark-surface border border-border dark:border-dark-border rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="p-8 flex justify-center">
              <Loader className="animate-spin text-accent dark:text-dark-accent" />
            </div>
          ) : results ? (
            <>
              {/* Tasks Results */}
              {results.tasks && results.tasks.length > 0 && (
                <div className="border-b border-border dark:border-dark-border">
                  <div className="px-4 py-2 bg-muted/50 dark:bg-dark-muted/20">
                    <p className="text-xs font-semibold text-muted dark:text-dark-muted uppercase">
                      Tasks
                    </p>
                  </div>
                  {results.tasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => handleSelect("task", task)}
                      className="w-full px-4 py-3 text-left hover:bg-muted dark:hover:bg-dark-muted transition-colors border-b border-border/30 dark:border-dark-border/30 last:border-b-0"
                    >
                      <div className="font-medium text-primary dark:text-dark-primary text-sm">
                        {task.title}
                      </div>
                      <div className="text-xs text-muted dark:text-dark-muted mt-1">
                        {task.board} • Priority: {task.priority}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Boards Results */}
              {results.boards && results.boards.length > 0 && (
                <div className="border-b border-border dark:border-dark-border">
                  <div className="px-4 py-2 bg-muted/50 dark:bg-dark-muted/20">
                    <p className="text-xs font-semibold text-muted dark:text-dark-muted uppercase">
                      Boards
                    </p>
                  </div>
                  {results.boards.map((board) => (
                    <button
                      key={board.id}
                      onClick={() => handleSelect("board", board)}
                      className="w-full px-4 py-3 text-left hover:bg-muted dark:hover:bg-dark-muted transition-colors border-b border-border/30 dark:border-dark-border/30 last:border-b-0"
                    >
                      <div className="font-medium text-primary dark:text-dark-primary text-sm">
                        {board.name}
                      </div>
                      <div className="text-xs text-muted dark:text-dark-muted mt-1">
                        {board.workspace} • {board.taskCount} tasks
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Members Results */}
              {results.members && results.members.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-muted/50 dark:bg-dark-muted/20">
                    <p className="text-xs font-semibold text-muted dark:text-dark-muted uppercase">
                      Members
                    </p>
                  </div>
                  {results.members.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => handleSelect("member", member)}
                      className="w-full px-4 py-3 text-left hover:bg-muted dark:hover:bg-dark-muted transition-colors border-b border-border/30 dark:border-dark-border/30 last:border-b-0"
                    >
                      <div className="font-medium text-primary dark:text-dark-primary text-sm">
                        {member.name}
                      </div>
                      <div className="text-xs text-muted dark:text-dark-muted mt-1">
                        {member.email} • {member.role}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* No results message */}
              {results.tasks.length === 0 &&
                results.boards.length === 0 &&
                results.members.length === 0 && (
                  <div className="p-8 text-center">
                    <p className="text-muted dark:text-dark-muted">
                      No results found for "{query}"
                    </p>
                  </div>
                )}
            </>
          ) : (
            <div className="p-4 text-sm text-muted dark:text-dark-muted">
              <p>Start typing to search tasks, boards, and members...</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
