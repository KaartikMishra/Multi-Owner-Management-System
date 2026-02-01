'use client'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useDebounceCallback } from 'usehooks-ts'
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { signUpSchema } from "@/schemas/signUpSchema"
import { sign } from "crypto"
import axios, { AxiosError } from 'axios'
import { set } from "mongoose"
import { ApiResponse } from "@/types/ApiResponse"
import { Loader2 } from "lucide-react"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { signInSchema } from "@/schemas/signInSchema"
import { signIn } from "next-auth/react"


const page = () => {
  const router = useRouter()

  //zod implementatiion :)
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: ''
    },
  })
  const onSubmit = async (data: z.infer<typeof signInSchema>) => {
    const result = await signIn('credentials', {
      redirect: false,
      identifier: data.email,
      password: data.password
    })
    if (result?.error) {
      toast.error("Login Failed", {
        description: "Incorrect username or password",
      });
    }else{
      toast.error("Error", {
        description: result?.error,
      });
    }
    if(result?.url){
       router.replace('/sign-up')
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow-lg">

        <div className="text-center">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-gray-900">
            Management system
          </h1>

          <p className="text-sm text-gray-600">
            Sign in to start your fitness journey with us
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email/Username</FormLabel>

                  <FormControl>
                    <Input {...field} placeholder="Enter Valid Email/Username" autoComplete="off" />
                  </FormControl>

                  <FormDescription>
                    Provide a concise title for your bug report.
                  </FormDescription>

                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>

                  <FormControl>
                    <Input {...field} placeholder="Enter Password" autoComplete="off" />
                  </FormControl>

                  <FormDescription>
                    Provide a concise title for your bug report.
                  </FormDescription>

                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">
             signIn
            </Button>
          </form>
        </Form>
        <div className="text-center mt-4">
          <p>
            Already a member?{' '}
            <Link href="/sign-up" className="text-blue-600 honver:text-blue-800">
              sign up
            </Link>
          </p>
        </div>
      </div>
    </div>

  )
}

export default page