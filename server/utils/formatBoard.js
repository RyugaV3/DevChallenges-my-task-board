// >> HELPER -> Format MongoDB board data for the frontend <<
function formatBoard(board) {
  return {
    id: board._id.toString(),
    title: board.title,
    description: board.description,

    tasks: board.tasks.map((task) => ({
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      icon: task.icon,
      status: task.status,
    })),
  };
}

export default formatBoard;
