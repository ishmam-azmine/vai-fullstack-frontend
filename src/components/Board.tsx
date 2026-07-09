import {
  DragDropContext,
  type DropResult,
} from "@hello-pangea/dnd";

import type { Task, TaskStatus } from "../types/task";
import Column from "./Column";

interface BoardProps {
  tasks: Task[];
  onStatusChange: (
    taskId: number,
    newStatus: TaskStatus
  ) => Promise<void>;
  onTaskClick: (task: Task) => void;
}

export default function Board({
  tasks,
  onStatusChange,
  onTaskClick,
}: BoardProps) {
  async function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    await onStatusChange(
      Number(draggableId),
      destination.droppableId as TaskStatus
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        <Column
          title="To Do"
          status="todo"
          tasks={tasks.filter(
            (task) => task.status === "todo"
          )}
          onTaskClick={onTaskClick}
        />

        <Column
          title="In Progress"
          status="in_progress"
          tasks={tasks.filter(
            (task) => task.status === "in_progress"
          )}
          onTaskClick={onTaskClick}
        />

        <Column
          title="Done"
          status="done"
          tasks={tasks.filter(
            (task) => task.status === "done"
          )}
          onTaskClick={onTaskClick}
        />

      </div>
    </DragDropContext>
  );
}