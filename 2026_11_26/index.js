import express from 'express'
import {PrismaClient} from "./generated/client.js";
const prisma = new PrismaClient();
const app = express()
app.use(express.json())
app.get('/', (req, res) => {
  res.send("insomnias calling😘")
})
app.post('/createPost', (req, res) => {
  async function main()
  {
    const cPost = await prisma.post.create({
      data:{
        content: req.body.content,
        author: {connect: {id: Number(req.body.userId)}},
      },
      include: {
        author: true
      }
    })
    console.log(cPost)
  }
  main().then(async () => {
    res.send("XDDDDD")
  })
})
app.post('/createUser', (req, res) => {
  async function main()
  {
    const cAuth = await prisma.author.create({
      data:{
        username: req.body.username,
      }
    })
    console.log(cAuth)
  }
  main().then(async () => {
    res.send("XDDDDD")
  })
})
app.post('/createComment', (req, res) => {
  async function main()
  {
    const cComm = await prisma.comment.create({
      data: {
        content: req.body.content,
        author: {connect: {id: Number(req.body.userId)}},
        post: {connect: {id: Number(req.body.postId)}}
      },
      include: {author: true, post: true}
    })
    console.log(cComm)
  }
  main().then(async () => {
    res.send("XDDDDD")
  })
})
app.get('/post/:id', async (req, res) => {
  const gPost = await prisma.post.findMany({
    where: {
      id: Number(req.params.id)
    },
    include: {author: true, comment: true}
  })
  res.json(gPost)
})
app.get('/comment/:id', async (req, res) => {
  const gComm = await prisma.comment.findMany({
    where: {
      id: Number(req.params.id),
    },
    include: {author: true,
      post: true}
  })
  res.json(gComm)
})
app.put('/post/:id', async (req, res) => {
  async function main(){
    const uPost = await prisma.post.update({
      data: {
        content: req.body.content
      },
      where: {
        id: Number(req.params.id)
      }
    })
    console.log(uPost)
  }
  main().then(async () => {
    res.send("XDDDDD")
  })
})
app.put('/comment/:id', async (req, res) => {
  async function main(){
    const uComm = await prisma.comment.update({
      data: {
        content: req.body.content
      },
      where: {
        id: Number(req.params.id)
      }
    })
    console.log(uComm)
  }
  main().then(async () => {
    res.send("XDDDDD")
  })
})
app.put('/user/:id', async (req, res) => {
  async function main(){
    const uUser = await prisma.author.update({
      data: {
        username: req.body.username
      },
      where: {
        id: Number(req.params.id)
      }
    })
    console.log(uUser)
  }
  main().then(async () => {
    res.send("XDDDDD")
  })
})
app.delete('/comment/:id', async (req, res) => {
  async function main(){
    const dComment = await prisma.comment.delete({
      where: {
        id: Number(req.params.id)
      },
    })
    console.log(dComment)
  }
  main().then(async () => {
    res.send("usun sms")
  })
})
app.delete('/post/:id', async (req, res) => {
  async function main(){
    const dComment = await prisma.comment.deleteMany({
      where: {
        postId: Number(req.params.id)
      },
    })
    const dPost = await prisma.post.delete({
      where: {
        id: Number(req.params.id)
      },
    })
    console.log(dPost, dComment)
  }
  main().then(async () => {
    res.send("usun sms")
  })
})
app.listen(6767, () => {
  console.log('App is running on http://localhost:6767')
})
