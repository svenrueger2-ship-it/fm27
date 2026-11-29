// v9.0: id of the current transfer window (season + summer/winter) – shared by the AI market and Deadline Day
export const deadlineKey = (world) => `${world.season}-${world.week < 10 ? 'S' : 'W'}`;
