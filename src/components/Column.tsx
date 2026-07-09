import { Droppable } from "@hello-pangea/dnd";

import type { Task, TaskStatus } from "../types/task";
import TaskCard from "./TaskCard";

interface ColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export default function Column({
  title,
  status,
  tasks,
  onTaskClick,
}: ColumnProps) {
  return (
    <Droppable droppableId={status}>
      {(provided) => (
        <div
          className="rounded-xl bg-slate-50 p-4 shadow-sm"
          ref={provided.innerRef}
          {...provided.droppableProps}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">
              {title}
            </h3>

            <span className="rounded-full bg-slate-200 px-3 py-1 text-sm font-medium text-slate-600">
              {tasks.length}
            </span>
          </div>

          <div className="space-y-4">
            {tasks.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
                No tasks
              </div>
            ) : (
              tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onClick={onTaskClick}
                />
              ))
            )}

            {provided.placeholder}
          </div>
        </div>
      )}
    </Droppable>
  );
}