import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
    ArrowUp01Icon,
    CalendarAdd01Icon,
    Delete02Icon,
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
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import { Computer } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

type Task = {
    id: string;
    name: string;
    dueDate?: Date;
    completed: boolean;
};

export default function Home() {
    const { setTheme, theme } = useTheme();

    const [open, setOpen] = useState({ popover: false, dropdown: false });
    const [date, setDate] = useState<Date | undefined>(undefined); // for shadcn date component
    const [newTask, setNewTask] = useState<string>(""); // data for incoming task
    const [tasks, setTasks] = useState<Task[]>([]); // all tasks
    const [disabled, setDisabled] = useState<boolean>(true); // state for add button

    const maxLength = 140;
    const inputRef = useRef<HTMLInputElement | null>(null);

    const [selected, setSelected] = useState<Set<string>>(new Set());

    const changeNewTask = (val: string) => setNewTask(val);

    useEffect(() => {
        setDisabled(newTask.trim().length <= 2);
    }, [newTask]);

    useEffect(() => {
        const raw = localStorage.getItem("all-tasks") ?? "[]";

        // parse safely and normalize to an array
        let parsed: unknown;
        try {
            parsed = JSON.parse(raw);
        } catch {
            parsed = [];
        }

        // if previous bug stored nested arrays, flatten one level
        const normalized = Array.isArray(parsed) ? parsed.flat() : [parsed];

        // revive dueDate strings to Date objects
        const revived = normalized.map((t: any) => ({
            ...t,
            dueDate: t?.dueDate ? new Date(t.dueDate) : undefined,
        }));

        setTasks(revived);
    }, []); // run once on mount

    useEffect(() => {
        localStorage.setItem("all-tasks", JSON.stringify(tasks));
    }, [tasks]);

    const generateId = (): string => {
        // creating list of all used ids
        let ids = new Set(tasks.map((t) => t.id));

        // generating new id and check for uniqueness
        let id = uuidv4();
        // chatgpt's solution for uniqueness
        while (ids.has(id)) id = uuidv4();
        return id;
    };

    const addTask = () => {
        if (newTask.trim().length <= 2) return;

        // populating new task
        const newId = generateId();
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

    const deleteTask = () => {
        if (selected.size < 1) return;
        let idsToRemove = new Set(selected);

        setTasks((prev) => prev.filter((t) => !idsToRemove.has(t.id)));
        setSelected(new Set());
    };

    const allSelected = tasks.length > 0 && selected.size === tasks.length;
    // const someSelected = selected.size > 0 && selected.size < tasks.length;
    const isSelected = (id: string) => {
        return selected.has(id);
    };

    const handleSelect = (id: string): void => {
        setSelected((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const handleSelectAll = () => {
        setSelected((prev) => {
            const nxt = new Set<string>();
            prev.size === tasks.length
                ? nxt.clear()
                : tasks.forEach((t) => nxt.add(t.id));
            return nxt;
        });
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
                                        ? "bg-primary/30! text-card-foreground"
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
                                        ? "bg-primary/30! text-card-foreground"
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
                                        ? "bg-primary/30! text-card-foreground"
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

            <div className="prose typography mx-auto flex max-w-4xl! flex-col items-center">
                <h1 className="font-manrope text-center">
                    To-do List and Notepad
                </h1>
                <p className="m-0!">Increase productivity, boost focus.</p>

                {tasks.length < 1 ? (
                    <Empty className="border-2 border-dashed">
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <Task01Icon />
                            </EmptyMedia>
                            <EmptyTitle>No task right now</EmptyTitle>
                            <EmptyDescription>
                                Increase productivity by creating and managing
                                tasks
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
                    <div className="mt-5 flex w-full flex-col gap-1">
                        <div className="item h-11 gap-2 hover:bg-transparent!">
                            <div className="h-full">
                                <span
                                    className={cn(
                                        "inline-flex h-full items-center justify-center gap-2 overflow-clip duration-200",
                                        selected.size > 0
                                            ? "mr-2 w-max"
                                            : "m-0! w-0",
                                    )}
                                >
                                    <Checkbox
                                        checked={allSelected}
                                        onCheckedChange={handleSelectAll}
                                    />
                                    <Separator
                                        orientation="vertical"
                                        className="h-[65%_!important]"
                                    />
                                </span>
                                <Button
                                    size="sm"
                                    className="bg-destructive/60 hover:bg-destructive/70 hover:scale-102 active:scale-98"
                                    disabled={selected.size < 1}
                                    onClick={deleteTask}
                                >
                                    <Delete02Icon />
                                    Delete{" "}
                                    {selected.size > 0 && `(${selected.size})`}
                                </Button>
                            </div>
                        </div>
                        {tasks.map((t) => (
                            <div
                                key={t.id}
                                id={t.id}
                                className={cn(
                                    "item group hover:text-foreground! text-muted-foreground! flex-col",
                                    isSelected(t.id) && "bg-muted",
                                )}
                            >
                                <div className="flex w-full items-center gap-2">
                                    <span className="inline-flex items-center justify-center">
                                        <Checkbox
                                            className={cn(
                                                "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100",
                                                isSelected(t.id) &&
                                                    "pointer-events-auto! opacity-100!",
                                            )}
                                            checked={selected.has(t.id)}
                                            onCheckedChange={() =>
                                                handleSelect(t.id)
                                            }
                                        />
                                    </span>
                                    <span className="line-clamp-1! inline-block flex-1">
                                        {t.name}
                                    </span>
                                </div>
                                {t.dueDate && (
                                    <div className="text-muted-foreground justify-center-start flex w-full gap-1 text-sm">
                                        <Separator className="ml-6 h-lh! w-0.75! rounded-[3px]" />
                                        <span className="">
                                            {t.dueDate.toLocaleDateString()}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="fixed bottom-4 left-1/2 w-9/10 max-w-2xl -translate-x-1/2">
                <InputGroup>
                    <InputGroupInput
                        ref={inputRef}
                        placeholder="I need to..."
                        value={newTask}
                        onChange={(e) => changeNewTask(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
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
                                        setDate(date ?? undefined);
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
