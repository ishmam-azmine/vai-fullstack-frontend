interface DateSelectorProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  onCreateTask: () => void;
}

export default function DateSelector({
  selectedDate,
  onDateChange,
  onCreateTask,
}: DateSelectorProps) {
  return (
    <div className="mb-8 flex items-center justify-between">

      <div>

        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          Task Board
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Organize your daily workflow.
        </p>

      </div>

      <div className="flex items-center gap-4">

        <button
          onClick={onCreateTask}
          className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg active:scale-95"
        >
          + New Task
        </button>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-700 shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none active:scale-95"
        />

      </div>

    </div>
  );
}