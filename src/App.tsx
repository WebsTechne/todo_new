import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
    ArrowUp01Icon,
    CalendarAdd01Icon,
    Logout02Icon,
    Moon01Icon,
    Settings02Icon,
    Sun03Icon,
    Task01Icon,
} from "hugeicons-react";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupText,
    InputGroupInput,
} from "./components/ui/input-group";
import { Separator } from "./components/ui/separator";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { Button, buttonVariants } from "./components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./components/ui/popover";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { Calendar } from "./components/ui/calendar";
import { toast } from "sonner";
import { cn } from "./lib/utils";
import { useTheme } from "./components/theme-provider";
import { Computer } from "lucide-react";

type Task = {
    id: string;
    name: string;
    dueDate?: Date;
    completed: boolean;
};

export default function App() {
    const { setTheme, theme } = useTheme();

    const [open, setOpen] = useState({ popover: false, dropdown: false });
    const [date, setDate] = useState<Date | undefined>(new Date()); // for shadcn date component
    const [newTask, setNewTask] = useState<string>(""); // data for incoming task
    const [tasks, setTasks] = useState<Task[]>([]); // all tasks
    const [disabled, setDisabled] = useState<boolean>(true); // state for add button

    const maxLength = 200;
    const inputRef = useRef<HTMLInputElement | null>(null);

    const changeNewTask = (val: string) => setNewTask(val);

    useEffect(() => {
        setDisabled(newTask.trim().length <= 2);
    }, [newTask]);

    function generateId() {
        // creating list of all used ids
        let ids = new Set<string>();
        tasks.forEach((t) => ids.add(t.id));
        ids = new Set(ids);

        // generating new id
        const id = uuidv4();

        // check for uniqueness
        if (ids.has(id)) generateId();
        else return id;
    }

    const addTask = () => {
        if (newTask.trim().length <= 2) return;

        // populating new task
        const newId = generateId() || `${Math.random() * 100000}-${new Date()}`;
        const newDate = date || undefined;

        const incomingTask = {
            id: newId,
            name: newTask,
            dueDate: newDate,
            completed: false,
        };
        setTasks((prev) => [...prev, incomingTask]);

        toast.success("Task added");
        setNewTask("");
        setDate(undefined);
    };

    return (
        <main className="bg-background min-h-screen overflow-x-clip p-3.5 md:p-6">
            {/* ---------- Settings ---------- */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        className={cn(
                            buttonVariants({ size: "icon" }),
                            "aspect-1! bg-background/50 hover:bg-background/50! border-muted text-foreground! fixed top-3 right-3 rounded-full border-1 shadow-md backdrop-blur-xs",
                            open.dropdown ? "rotate-180" : "",
                        )}
                    >
                        <Settings02Icon strokeWidth={2} />
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="z-100! mr-5 min-w-40">
                    <DropdownMenuGroup className="text-muted-foreground flex flex-row! items-center justify-between gap-2 p-1 text-sm">
                        Change Theme
                        <span className="flex items-center rounded-full bg-black/7 p-0.5 dark:bg-black/25">
                            <DropdownMenuItem
                                className={cn(
                                    theme === "light"
                                        ? "bg-muted!"
                                        : "hover:bg-muted/30!",
                                    "grid size-6.5! place-items-center rounded-full p-0!",
                                )}
                                onClick={() => setTheme("light")}
                            >
                                <Sun03Icon className="size-4" />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className={cn(
                                    theme === "dark"
                                        ? "bg-muted!"
                                        : "hover:bg-muted/30!",
                                    "grid size-6.5! place-items-center rounded-full p-0!",
                                )}
                                onClick={() => setTheme("dark")}
                            >
                                <Moon01Icon className="size-4" />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className={cn(
                                    theme === "system"
                                        ? "bg-muted!"
                                        : "hover:bg-muted/30!",
                                    "grid size-6.5! place-items-center rounded-full p-0!",
                                )}
                                onClick={() => setTheme("system")}
                            >
                                <Computer className="size-4" />
                            </DropdownMenuItem>
                        </span>
                    </DropdownMenuGroup>

                    <DropdownMenuGroup>
                        <DropdownMenuItem variant="destructive">
                            <Logout02Icon strokeWidth={2} />
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            <div className="prose typography mx-auto max-w-4xl!">
                <h1>To-do List and Notepad</h1>
                <div className="mt-5 flex flex-col">
                    {tasks.length < 1 ? (
                        <Empty className="border-2 border-dashed">
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <Task01Icon />
                                </EmptyMedia>
                                <EmptyTitle>No task right now</EmptyTitle>
                                <EmptyDescription>
                                    Increase productivity by creating and
                                    managing tasks
                                </EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => inputRef.current?.focus()}
                                >
                                    Add a task
                                </Button>
                            </EmptyContent>
                        </Empty>
                    ) : (
                        tasks.map((t) => <div key={t.id}>{t.name}</div>)
                    )}
                </div>
            </div>

            <div className="fixed bottom-4 left-1/2 w-9/10 max-w-2xl -translate-x-1/2">
                <InputGroup>
                    <InputGroupInput
                        ref={inputRef}
                        placeholder="I need to..."
                        value={newTask}
                        onChange={(e) => changeNewTask(e.target.value)}
                        maxLength={maxLength}
                        aria-label="New task"
                    />
                    <InputGroupAddon align="block-end">
                        <Popover
                            open={open.popover}
                            onOpenChange={(o) =>
                                setOpen((prev) => ({ ...prev, popover: o }))
                            }
                        >
                            <PopoverTrigger asChild>
                                <InputGroupButton
                                    variant="outline"
                                    className="rounded-full"
                                    size="icon-xs"
                                >
                                    <CalendarAdd01Icon strokeWidth={2} />
                                </InputGroupButton>
                            </PopoverTrigger>

                            <PopoverContent
                                className="h-max w-auto overflow-hidden p-0 duration-300"
                                align="start"
                            >
                                <Calendar
                                    mode="single"
                                    selected={date}
                                    className="rounded-md border shadow-sm"
                                    captionLayout="label"
                                    onSelect={(date) => {
                                        setDate(date);
                                        setOpen((prev) => ({
                                            ...prev,
                                            popover: false,
                                        }));
                                    }}
                                />
                            </PopoverContent>
                        </Popover>

                        <InputGroupText className="ml-auto">
                            {newTask.length}/{maxLength}
                        </InputGroupText>
                        <Separator orientation="vertical" className="!h-4" />
                        <InputGroupButton
                            variant="default"
                            className="rounded-full"
                            size="icon-xs"
                            disabled={disabled}
                            onClick={addTask}
                        >
                            <ArrowUp01Icon />
                            <span className="sr-only">Send</span>
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
            </div>
        </main>
    );
}
