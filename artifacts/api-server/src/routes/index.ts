import { Router, type IRouter } from "express";
import healthRouter from "./health";
import repliesRouter from "./replies";

const router: IRouter = Router();

router.use(healthRouter);
router.use(repliesRouter);

export default router;
