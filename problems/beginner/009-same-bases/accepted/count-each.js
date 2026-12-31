function sameBases(first, second) {
  // 只有四種鹼基，所以最多切八次，不會跟著長度變多
  return [...'ACGT'].every((base) => first.split(base).length === second.split(base).length)
}
